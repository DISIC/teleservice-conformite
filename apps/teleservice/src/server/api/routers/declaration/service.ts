import type { AuditOutcome } from "~/domain/declaration/conformity";
import { TRPCError } from "@trpc/server";
import type { Payload } from "payload";
import type z from "zod";
import { appKindOptions, rgaaVersionOptions } from "~/payload/selectOptions";
import {
	type DeclarationRow,
	getDefaultDeclarationName,
	type PopulatedDeclaration,
	publicUserSelect,
	toPublicUser,
} from "~/server/api/utils/payload-helper";
import {
	saveSection,
	writeDeclaration,
} from "~/server/api/utils/section-write";
import {
	extractDeclarationContentToDeposit,
	depositedAuditOutcome,
	parseDepositedDeclaration,
} from "~/domain/declaration/deposited/snapshot";
import { requiresRgaa5 } from "~/domain/declaration/rgaaVersion";
import { DUPLICATE_SITE_MESSAGE, siteKey } from "~/domain/declaration/siteUrl";
import { validateDeclaration } from "~/domain/declaration/validate";
import type { Declaration } from "~/payload/payload-types";
import type { declarationGeneral } from "~/forms/declaration/declarationSchema";
import { SHORT_TEXT_MAX } from "~/forms/rules";
import { analyzeUrlWithAlbert } from "../albert";
import {
	fetchAraReport,
	getUserEntity,
	hostnameOf,
	type ImportedDeclarationData,
	normalizeAlbertResponse,
	normalizeAraReport,
	parseAraReportId,
} from "./utils";

/**
 * Creates a declaration from imported ARA or AI data. Every imported section is
 * flagged `toVerify` for the user to review. Grants the creator admin access.
 */
const createDeclarationFromImportedData = async (
	payload: Payload,
	userId: number,
	data: ImportedDeclarationData,
	source: "ara" | "ai",
): Promise<number> => {
	const transactionID = await payload.db.beginTransaction();

	if (!transactionID) {
		throw new TRPCError({
			code: "INTERNAL_SERVER_ERROR",
			message: "Failed to start database transaction",
		});
	}

	try {
		// An AI-extracted name is unreliable (often the URL itself): the user names the declaration.
		const declarationName =
			source === "ara" && data.service.name?.trim()
				? data.service.name
				: await getDefaultDeclarationName(payload, userId);

		const entity = await getUserEntity(payload, userId);
		const entityId =
			entity?.id ??
			(
				await payload.create({
					collection: "entities",
					draft: true,
					// The generated declaration name is a placeholder, not an entity name.
					data: {
						name:
							data.responsibleEntity?.trim() ||
							hostnameOf(data.service.url) ||
							declarationName,
					},
					req: { transactionID },
				})
			).id;

		const appKind = appKindOptions.find(
			(option) => option.value === data.service.type,
		)?.value;
		const declaration = await payload.create({
			collection: "declarations",
			data: {
				name: declarationName,
				url: data.service.url ?? "",
				app_kind: appKind,
				status: "undeposited",
				entity: entityId,
				created_by: userId,
				fromSource: source,
				audit: {
					isRealised: true,
					realisedBy: data.auditRealizedBy || "-",
					rgaa_version: requiresRgaa5(appKind)
						? "rgaa_5"
						: ((data.rgaaVersion ??
								"rgaa_4") as (typeof rgaaVersionOptions)[number]["value"]),
					rate: Number(data.taux?.replace("%", "")) || 0,
					testEnvironments: data.testEnvironments.map((name) => ({ name })),
					usedTools: data.usedTools.map((name) => ({ name })),
					technologies: data.technologies.map((name) => ({ name })),
					compliantElements:
						data.compliantElements
							.map((element) => `- ${element}`)
							.join("\n") || "",
					nonCompliantElements: data.nonCompliantElements || "",
					disproportionnedCharge: data.disproportionnedCharge || "",
					optionalElements: data.optionalElements || "",
					toVerify: true,
				},
				// The source's publication date is when the declaration first went
				// public, not when the audit ran. Unknown defaults to today, editable until deposit.
				first_published_at:
					data.publishedAt && !Number.isNaN(Date.parse(data.publishedAt))
						? new Date(data.publishedAt).toISOString()
						: new Date().toISOString(),
				contact: {
					name: data.service.name
						? `Contact - ${data.service.name}`.slice(0, SHORT_TEXT_MAX)
						: "Contact de la déclaration",
					email: data.contact.email || undefined,
					url: data.contact.url || undefined,
					toVerify: true,
				},
				schema: {
					name: data.service.name
						? `Schéma - ${data.service.name}`.slice(0, SHORT_TEXT_MAX)
						: "Schéma pluriannuel",
					url: data.schema.currentYearSchemaUrl ?? undefined,
					actionPlanUrls: [],
					skipped: false,
					toVerify: true,
				},
			},
			req: { transactionID },
			draft: true,
		});

		const declarationId = Number(declaration.id);

		await payload.create({
			collection: "access-rights",
			data: {
				declaration: declarationId,
				user: userId,
				role: "admin",
				status: "approved",
			},
			req: { transactionID },
		});

		await payload.db.commitTransaction(transactionID);

		return declarationId;
	} catch (error) {
		await payload.db.rollbackTransaction(transactionID);
		throw error;
	}
};

export const DECLARATIONS_PER_PAGE = 10;

export type DeclarationsPage = {
	docs: PopulatedDeclaration[];
	page: number;
	totalPages: number;
	totalDocs: number;
	limit: number;
};

/** One page of the caller's declarations, newest first; the client fetches the next pages on demand. */
export const listOwnedDeclarations = async (
	payload: Payload,
	userId: number,
	page = 1,
): Promise<DeclarationsPage> => {
	const result = await payload.find({
		collection: "declarations",
		depth: 1,
		joins: false,
		populate: {
			users: publicUserSelect,
			contacts: { name: true },
			schemas: { name: true },
		},
		page,
		limit: DECLARATIONS_PER_PAGE,
		sort: "-createdAt",
		where: {
			"accessRights.user": { equals: userId },
			"accessRights.status": { equals: "approved" },
		},
	});
	return {
		// With joins off the join field comes back undefined, which getServerSideProps cannot serialize.
		docs: result.docs.map(({ accessRights: _accessRights, ...doc }) => ({
			...(doc as PopulatedDeclaration),
			created_by: toPublicUser(doc.created_by),
		})),
		page: result.page ?? page,
		totalPages: result.totalPages,
		totalDocs: result.totalDocs,
		limit: DECLARATIONS_PER_PAGE,
	};
};

// A row only needs to know a deposit exists: the snapshot stays on the server.
const DEPOSITED = "deposited";

const depositedOutcomeOf = (
	content: string | null | undefined,
): AuditOutcome | null => {
	const deposited = parseDepositedDeclaration(content);
	return deposited ? depositedAuditOutcome(deposited.audit) : null;
};

/** Every declaration of the entity, reduced to its list row: colleagues without an access right see no content. */
export const listEntityDeclarationRows = async (
	payload: Payload,
	entityId: number,
): Promise<DeclarationRow[]> => {
	const result = await payload.find({
		collection: "declarations",
		depth: 0,
		where: { entity: { equals: entityId } },
		limit: 1000,
		select: {
			name: true,
			slug: true,
			app_kind: true,
			depositedContent: true,
			deposited_at: true,
			link_verified_at: true,
			audit: {
				isRealised: true,
				rate: true,
				rgaa_version: true,
				hasBlockingElements: true,
			},
		},
	});

	return result.docs.map((doc) => ({
		id: doc.id,
		name: doc.name ?? null,
		slug: doc.slug ?? null,
		app_kind: doc.app_kind ?? null,
		depositedContent: doc.depositedContent ? DEPOSITED : null,
		auditOutcome: depositedOutcomeOf(doc.depositedContent),
		deposited_at: doc.deposited_at ?? null,
		link_verified_at: doc.link_verified_at ?? null,
		audit: doc.audit
			? {
					isRealised: doc.audit.isRealised ?? null,
					rate: doc.audit.rate ?? null,
					rgaa_version: doc.audit.rgaa_version ?? null,
					hasBlockingElements: doc.audit.hasBlockingElements ?? null,
				}
			: null,
	}));
};

/** Fetches and normalizes an ARA report (fetch-only; no declaration created). */
export const getAraReportData = async (
	araId: string,
): Promise<ImportedDeclarationData> =>
	normalizeAraReport(await fetchAraReport(araId));

/**
 * Manual creation collects only the declaration name; the rest of the general
 * info (type, URL, domain) is filled afterwards on the declaration's general
 * Section. The entity is linked as-is (not overwritten) when the user already
 * has one, otherwise a placeholder entity is created.
 */
export const createManualDeclaration = async (
	payload: Payload,
	userId: number,
	input: {
		name: string;
		entityId?: number;
		kind: "website" | "mobile_app";
		url?: string;
		mobilePlatform?: NonNullable<Declaration["mobile_platform"]>;
	},
): Promise<number> => {
	const { name, entityId, kind } = input;
	if (
		kind === "website" &&
		input.url &&
		(await isSiteAlreadyDeposited(payload, input.url))
	)
		throw new TRPCError({
			code: "CONFLICT",
			message: DUPLICATE_SITE_MESSAGE,
		});

	const declarationEntityId =
		entityId ??
		(
			await payload.create({
				collection: "entities",
				draft: true,
				data: { name },
			})
		).id;

	const declaration = await payload.create({
		collection: "declarations",
		draft: true,
		data: {
			name,
			entity: declarationEntityId,
			created_by: userId,
			status: "undeposited",
			fromSource: "manual",
			app_kind: kind,
			url: kind === "website" ? (input.url ?? "") : "",
			mobile_platform: kind === "mobile_app" ? input.mobilePlatform : null,
		},
	});

	await payload.create({
		collection: "access-rights",
		data: {
			declaration: declaration.id,
			user: userId,
			role: "admin",
			status: "approved",
		},
	});

	return Number(declaration.id);
};

/** Import path — ARA: fetch the structured report, then create. */
export const createDeclarationFromAra = async (
	payload: Payload,
	userId: number,
	araUrl: string,
): Promise<number> => {
	const data = await getAraReportData(parseAraReportId(araUrl));

	return createDeclarationFromImportedData(payload, userId, data, "ara");
};

/** Import path — IA: parse the hosted page with Albert, then create (À vérifier). */
export const createDeclarationFromUrlAnalysis = async (
	payload: Payload,
	userId: number,
	url: string,
): Promise<number> => {
	const data = normalizeAlbertResponse(await analyzeUrlWithAlbert(url));

	return createDeclarationFromImportedData(payload, userId, data, "ai");
};

export const deleteDeclaration = async (
	payload: Payload,
	declaration: PopulatedDeclaration,
): Promise<number> => {
	await payload.update({
		collection: "declarations",
		id: declaration.id,
		data: { deletedAt: new Date().toISOString() },
		trash: true,
	});

	return declaration.id;
};

type DeclarationGeneralUpdateInput = z.infer<
	typeof declarationGeneral
>["general"];

export const updateDeclaration = async (
	payload: Payload,
	declaration: PopulatedDeclaration,
	general: DeclarationGeneralUpdateInput,
) => {
	const { organisation } = general;
	const entityId = declaration.entity?.id;

	// Sequential autosave persists partials: a cleared name keeps its saved value.
	const entityData = organisation ? { name: organisation } : {};
	if (organisation && entityId)
		await payload.update({
			collection: "entities",
			id: entityId,
			data: entityData,
		});

	// The entity name is public content: the drift check must see its new value.
	const current = declaration.entity
		? { ...declaration, entity: { ...declaration.entity, ...entityData } }
		: declaration;

	return saveSection(payload, current, "infos", general);
};

export const updateDeclarationName = (
	payload: Payload,
	declaration: PopulatedDeclaration,
	name: string,
) => writeDeclaration(payload, declaration, { name });

// Deposit always validates: the snapshot is server-built — clients never supply depositedContent.
export const depositDeclaration = async (
	payload: Payload,
	declaration: PopulatedDeclaration,
) => {
	const errors = validateDeclaration(declaration);
	if (errors.length > 0) {
		throw new TRPCError({
			code: "PRECONDITION_FAILED",
			message: "Declaration is incomplete and cannot be deposited",
		});
	}

	const depositedAt = new Date();
	const result = await payload.update({
		collection: "declarations",
		id: declaration.id,
		depth: 0,
		data: {
			status: "deposited",
			depositedContent: JSON.stringify(
				extractDeclarationContentToDeposit(declaration, { depositedAt }),
			),
			deposited_at: depositedAt.toISOString(),
			first_published_at:
				declaration.first_published_at ?? depositedAt.toISOString(),
		},
	});

	return {
		...result,
		created_by: declaration.created_by,
		entity: declaration.entity,
	};
};

export const getPreviousDepositedRate = async (
	payload: Payload,
	declaration: PopulatedDeclaration,
): Promise<number | null> => {
	const versions = await payload.findVersions({
		collection: "declarations",
		where: {
			parent: { equals: declaration.id },
			"version.status": { equals: "deposited" },
		},
		limit: 2,
		sort: "-updatedAt",
	});

	const previousVersion = versions.docs[1];

	const deposited = parseDepositedDeclaration(
		previousVersion?.version?.depositedContent,
	);
	return deposited?.audit.rate ?? null;
};

export const revertToDeposited = async (
	payload: Payload,
	declaration: PopulatedDeclaration,
): Promise<number> => {
	if (!declaration.depositedContent) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "No deposited content to revert to",
		});
	}

	// Groups are captured by the declaration's own version history, so restoring
	// the last deposited version restores the whole declaration in one step.
	const latestDeposited = await payload.findVersions({
		collection: "declarations",
		where: {
			parent: { equals: declaration.id },
			"version.status": { equals: "deposited" },
		},
		limit: 1,
		sort: "-updatedAt",
	});

	const previousVersionId = latestDeposited.docs[0]?.id;

	if (!previousVersionId) {
		throw new TRPCError({
			code: "INTERNAL_SERVER_ERROR",
			message: "Failed to find previous version of the declaration",
		});
	}

	await payload.restoreVersion({
		collection: "declarations",
		id: previousVersionId,
	});

	return declaration.id;
};

/** A website Declaration, from any organisation, has already been deposited for this site. */
export const isSiteAlreadyDeposited = async (
	payload: Payload,
	url: string,
): Promise<boolean> => {
	const key = siteKey(url);
	if (!key) return false;
	const host = key.split("/")[0];
	const candidates = await payload.find({
		collection: "declarations",
		where: {
			and: [
				{ app_kind: { equals: "website" } },
				{ depositedContent: { exists: true } },
				{
					or: [
						{ url: { contains: `://${host}` } },
						{ url: { contains: `://www.${host}` } },
					],
				},
			],
		},
		select: { url: true },
		pagination: false,
		depth: 0,
	});
	return candidates.docs.some(
		(candidate) => !!candidate.url && siteKey(candidate.url) === key,
	);
};
