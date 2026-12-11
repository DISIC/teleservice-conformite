import z from "zod";
import {
	appKindOptions,
	rgaaVersionOptions,
	testEnvironmentOptions,
	toolOptions,
} from "~/payload/selectOptions";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";
import { NO_AUDIT } from "~/domain/declaration/deposited/noAudit";
import type { AuditOutcome } from "~/domain/declaration/conformity";
import {
	reportsBlockingElements,
	requiresUsedTools,
} from "~/domain/declaration/rgaaVersion";

type OptionLabel<T extends readonly { label: string }[]> = T[number]["label"];

export type AppKindLabel = OptionLabel<typeof appKindOptions> | "";
export type RgaaVersionLabel = OptionLabel<typeof rgaaVersionOptions>;

const appKindLabels = appKindOptions.map((option) => option.label);
const rgaaVersionLabels = rgaaVersionOptions.map((option) => option.label);

/** The public snapshot's contract. Parsed, never cast: a snapshot that fails
 *  it is treated as absent rather than rendered half-filled. */
export const depositedDeclarationSchema = z.object({
	name: z.string(),
	entityName: z.string(),
	schema: z.object({
		schemaName: z.string(),
		schemaUrl: z.string(),
		actionPlanUrls: z.array(z.object({ name: z.string(), url: z.string() })),
	}),
	appKindLabel: z.enum([...appKindLabels, ""]),
	url: z.string(),
	// ISO calendar dates (YYYY-MM-DD): what the public reads, timezone-free.
	firstPublishedAt: z.iso.date(),
	depositedAt: z.iso.date(),
	audit: z.object({
		isRealised: z.boolean(),
		rgaa_version: z.enum(rgaaVersionLabels),
		// Snapshots deposited before these fields read as undated, external audits.
		date: z.union([z.iso.date(), z.literal("")]).default(""),
		isInternal: z.boolean().default(false),
		realised_by: z.string(),
		rate: z.number(),
		// A snapshot without this field reads as "no blocking element".
		blockingElements: z.string().default(""),
		nonCompliantElements: z.string().nullable(),
		disproportionnedCharge: z.string().nullable(),
		optionalElements: z.string().nullable(),
		compliantElements: z.string(),
		technologies: z.array(z.object({ name: z.string() })),
		testEnvironments: z.array(z.string()),
		usedTools: z.array(z.string()),
	}),
	contact: z.object({
		url: z.string().nullable(),
		email: z.string().nullable(),
	}),
});

export type DepositedDeclaration = z.infer<typeof depositedDeclarationSchema>;

// The snapshot keeps blocking elements only when the audit reported some, so their text is the answer.
export const depositedAuditOutcome = (
	audit: DepositedDeclaration["audit"],
): AuditOutcome => ({
	isRealised: audit.isRealised,
	rate: audit.rate,
	hasBlockingElements: audit.blockingElements.trim().length > 0,
});

export const parseDepositedDeclaration = (
	json: string | null | undefined,
): DepositedDeclaration | null => {
	if (!json) return null;
	try {
		const result = depositedDeclarationSchema.safeParse(JSON.parse(json));
		return result.success ? result.data : null;
	} catch {
		return null;
	}
};

const toIsoDate = (value: string | Date | null | undefined): string | null => {
	if (!value) return null;
	const date = value instanceof Date ? value : new Date(value);
	return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10);
};

type SnapshotDates = {
	depositedAt?: Date;
};

export const extractDeclarationContentToDeposit = (
	declaration: PopulatedDeclaration,
	dates: SnapshotDates = {},
): DepositedDeclaration => {
	const depositedAt =
		toIsoDate(dates.depositedAt) ?? toIsoDate(declaration.deposited_at) ?? "";
	// Without a realised audit there is nothing to deposit about it, whatever
	// details the row still carries.
	const audit =
		declaration.audit?.isRealised === true ? declaration.audit : NO_AUDIT;
	return {
		name: declaration.name ?? "",
		entityName: declaration.entity?.name ?? "",
		schema: {
			schemaName: declaration?.schema?.name ?? "",
			schemaUrl: declaration?.schema?.url ?? "",
			actionPlanUrls: (declaration?.schema?.actionPlanUrls ?? []).map(
				(item) => ({ name: item.name ?? "", url: item.url ?? "" }),
			),
		},
		appKindLabel:
			appKindOptions.find((kind) => kind.value === declaration.app_kind)
				?.label ?? "",
		url: declaration?.url ?? "",
		firstPublishedAt: toIsoDate(declaration.first_published_at) ?? depositedAt,
		depositedAt,
		audit: {
			isRealised: audit.isRealised === true,
			rgaa_version:
				rgaaVersionOptions.find((option) => option.value === audit.rgaa_version)
					?.label ?? "RGAA 4",
			date: toIsoDate(audit.date) ?? "",
			isInternal: audit.isInternal === true,
			realised_by: audit.realisedBy ?? "",
			rate: audit.rate ?? 0,
			blockingElements: reportsBlockingElements(audit)
				? (audit.blockingElements ?? "")
				: "",
			nonCompliantElements: audit.nonCompliantElements ?? "",
			disproportionnedCharge: audit.disproportionnedCharge ?? "",
			optionalElements: audit.optionalElements ?? "",
			compliantElements: audit.compliantElements ?? "",
			technologies: (audit.technologies ?? []).map(({ name }) => ({ name })),
			testEnvironments: (audit.testEnvironments ?? []).map(
				(env) =>
					testEnvironmentOptions.find((option) => option.value === env.name)
						?.label ?? env.name,
			),
			usedTools: requiresUsedTools(audit.rgaa_version)
				? (audit.usedTools ?? []).map(
						(tool) =>
							toolOptions.find((option) => option.value === tool.name)?.label ??
							tool.name,
					)
				: [],
		},
		contact: {
			url: declaration.contact?.url ?? "",
			email: declaration.contact?.email ?? "",
		},
	};
};
