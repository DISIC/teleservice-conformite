import { TRPCError } from "@trpc/server";
import type { Payload } from "payload";
import z from "zod";
import {
	EMAIL_MAX,
	LIST_MAX,
	LONG_TEXT_MAX,
	SHORT_TEXT_MAX,
	URL_MAX,
} from "~/forms/rules";
import { testEnvironmentOptions, toolOptions } from "~/payload/selectOptions";
import type { AlbertResponse } from "../albert";

/** Maps free-text tool names onto option values when a label matches, keeping unknown names verbatim. */
const canonicalizeOptionValues = (
	tools: string[],
	options: typeof toolOptions | typeof testEnvironmentOptions,
): string[] => {
	const toolLabels = options.map((option) => option.label);

	return [
		...new Set(
			tools.reduce((acc: string[], option) => {
				const matchedTool = toolLabels.find((label) =>
					option.toLowerCase().includes(label.toLowerCase()),
				);

				if (matchedTool) {
					const toolOptionValue = toolOptions.find(
						(tool) => tool.label === matchedTool,
					)?.value;
					if (toolOptionValue && !acc.includes(toolOptionValue))
						acc.push(toolOptionValue);
				} else {
					acc.push(option);
				}

				return acc;
			}, []),
		),
	];
};

export const importedDeclarationDataSchema = z.object({
	service: z.object({
		name: z.string().nullable(),
		type: z.string().nullable(),
		url: z.string().nullable(),
	}),
	taux: z.string().nullable(),
	rgaaVersion: z.string().nullable(),
	auditRealizedBy: z.string().nullable(),
	publishedAt: z.string().nullable(),
	responsibleEntity: z.string().nullable(),
	compliantElements: z.array(z.string()),
	technologies: z.array(z.string()),
	testEnvironments: z.array(z.string()),
	usedTools: z.array(z.string()),
	nonCompliantElements: z.string().nullable(),
	disproportionnedCharge: z.string().nullable(),
	optionalElements: z.string().nullable(),
	contact: z.object({
		email: z.string().nullable(),
		url: z.string().nullable(),
	}),
	schema: z.object({
		currentYearSchemaUrl: z.string().nullable(),
	}),
});

/**
 * Single normalized shape every import source (ARA API, Albert) converges to
 * before we build collection rows. One target buys one create path and one
 * place to guard against ARA API drift / Albert hallucinations; the future
 * "update from ARA" flow reuses these same normalizers.
 */
export type ImportedDeclarationData = z.infer<
	typeof importedDeclarationDataSchema
>;

// ARA and Albert payloads are untyped: a non-string value is passed through as-is.
const clip = (max: number, value: string | null) =>
	typeof value === "string" ? value.slice(0, max) : value;

// A cut URL or email would point elsewhere: an over-long one is dropped instead.
const dropOverLong = (max: number, value: string | null) =>
	typeof value === "string" && value.length > max ? null : value;

const clipList = (items: string[]) =>
	items
		.slice(0, LIST_MAX)
		.map((item) =>
			typeof item === "string" ? item.slice(0, SHORT_TEXT_MAX) : item,
		);

/** Pages are joined as one bullet line each: keep whole lines while the text fits. */
const fitPages = (pages: string[]) => {
	const kept: string[] = [];
	let length = 0;
	for (const page of pages) {
		length += (kept.length > 0 ? 1 : 0) + `- ${page}`.length;
		if (length > LONG_TEXT_MAX) break;
		kept.push(page);
	}
	return kept;
};

/** Imported data is cut to the section save bounds, or an over-long field
 *  would block every later save of its section; imports are flagged À vérifier. */
export const fitToSaveBounds = (
	data: ImportedDeclarationData,
): ImportedDeclarationData => ({
	...data,
	service: {
		...data.service,
		name: clip(SHORT_TEXT_MAX, data.service.name),
		url: dropOverLong(URL_MAX, data.service.url),
	},
	auditRealizedBy: clip(SHORT_TEXT_MAX, data.auditRealizedBy),
	responsibleEntity: clip(SHORT_TEXT_MAX, data.responsibleEntity),
	compliantElements: fitPages(data.compliantElements),
	technologies: clipList(data.technologies),
	testEnvironments: clipList(data.testEnvironments),
	usedTools: clipList(data.usedTools),
	nonCompliantElements: clip(LONG_TEXT_MAX, data.nonCompliantElements),
	disproportionnedCharge: clip(LONG_TEXT_MAX, data.disproportionnedCharge),
	optionalElements: clip(LONG_TEXT_MAX, data.optionalElements),
	contact: {
		email: dropOverLong(EMAIL_MAX, data.contact.email),
		url: dropOverLong(URL_MAX, data.contact.url),
	},
	schema: {
		currentYearSchemaUrl: dropOverLong(
			URL_MAX,
			data.schema.currentYearSchemaUrl,
		),
	},
});

/** Maps a raw ARA report (GET /api/reports/:id) into the normalized shape. */
export const normalizeAraReport = (araJson: any): ImportedDeclarationData =>
	fitToSaveBounds({
		service: {
			name: araJson.procedureName ?? null,
			type: null,
			url: araJson.procedureUrl ?? null,
		},
		taux:
			araJson.accessibilityRate != null
				? `${araJson.accessibilityRate}%`
				: null,
		rgaaVersion: "rgaa_4",
		auditRealizedBy: araJson.context?.auditorOrganisation ?? null,
		publishedAt: araJson.publishDate ?? null,
		responsibleEntity: araJson.procedureInitiator ?? null,
		compliantElements: (araJson.pageDistributions ?? []).map(
			(page: any) => page?.name,
		),
		technologies: araJson.context?.technologies ?? [],
		testEnvironments: canonicalizeOptionValues(
			(araJson.context?.environments ?? []).map(
				(env: any) => env?.assistiveTechnology,
			),
			testEnvironmentOptions,
		),
		usedTools: canonicalizeOptionValues(
			araJson.context?.tools ?? [],
			toolOptions,
		),
		nonCompliantElements: araJson.notCompliantContent ?? null,
		disproportionnedCharge: araJson.derogatedContent ?? null,
		optionalElements: araJson.notInScopeContent ?? null,
		contact: {
			email: araJson.contactEmail ?? null,
			url: araJson.contactFormUrl ?? null,
		},
		schema: { currentYearSchemaUrl: araJson.context?.schemaUrl ?? null },
	});

/** Maps an Albert response into the normalized shape (tool labels canonicalized). */
export const normalizeAlbertResponse = (
	albert: AlbertResponse,
): ImportedDeclarationData =>
	fitToSaveBounds({
		...albert,
		rgaaVersion: albert.rgaaVersion ?? "rgaa_4",
		testEnvironments: canonicalizeOptionValues(
			albert.testEnvironments,
			testEnvironmentOptions,
		),
		usedTools: canonicalizeOptionValues(albert.usedTools, toolOptions),
	});

/** Reads the active user's entity (linked at signup), or null when unset. */
export const getUserEntity = async (payload: Payload, userId: number) => {
	const user = await payload.findByID({
		collection: "users",
		id: userId,
		depth: 1,
		select: { entity: true },
	});

	return typeof user?.entity === "object" ? user.entity : null;
};

/** Best-effort hostname of a URL, used as an entity-name fallback. */
export const hostnameOf = (url: string | null): string | null => {
	if (!url) return null;
	try {
		return new URL(url).hostname;
	} catch {
		return null;
	}
};

const ARA_REPORT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

/** Extracts the ARA report id from a report URL, validating host and format. */
export const parseAraReportId = (araUrl: string): string => {
	let parsed: URL;
	try {
		parsed = new URL(araUrl.trim());
	} catch {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "URL de l'audit Ara invalide",
		});
	}

	const segments = parsed.pathname.split("/").filter(Boolean);
	const id = segments[segments.length - 1] ?? "";

	if (
		parsed.protocol !== "https:" ||
		parsed.hostname !== "ara.numerique.gouv.fr" ||
		!ARA_REPORT_ID_PATTERN.test(id)
	) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "URL de l'audit Ara invalide",
		});
	}

	return id;
};

/** Fetches a raw ARA report by id, throwing a tRPC error on failure. */
export const fetchAraReport = async (araId: string): Promise<any> => {
	const trimmedId = araId.trim();
	if (!ARA_REPORT_ID_PATTERN.test(trimmedId)) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: "Identifiant de rapport Ara invalide",
		});
	}

	const araResponse = await fetch(
		`https://ara.numerique.gouv.fr/api/reports/${encodeURIComponent(trimmedId)}`,
		{ signal: AbortSignal.timeout(10_000) },
	);

	if (!araResponse.ok) {
		throw new TRPCError({
			code: "BAD_REQUEST",
			message: `Failed to fetch ARA info: ${araResponse.statusText}`,
		});
	}

	return araResponse.json();
};
