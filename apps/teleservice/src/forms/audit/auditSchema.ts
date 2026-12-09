import z from "zod";

import {
	type RgaaVersion,
	reportsBlockingElements,
	requiresRgaa5,
	requiresUsedTools,
} from "~/domain/declaration/rgaaVersion";
import type { Declaration } from "~/payload/payload-types";
import { submitFormOptions } from "~/forms/formOptions";
import {
	invalidDateIssue,
	LIST_FORMAT_MESSAGE,
	notFutureDateIssue,
	parseBulletList,
	toBulletList,
} from "~/forms/rules";
import {
	rgaaVersionOptions,
	testEnvironmentOptions,
	toolOptions,
} from "~/payload/selectOptions";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";

/**
 * Four independent audit forms — one per Sub-section. Every schema validates
 * only the fields its Sub-section owns.
 *
 * Each `auditTo*Values` mapper sits next to its schema/defaults so the deposit
 * gate validates the exact shape its form feeds — keep them in sync.
 */

type Audit = PopulatedDeclaration["audit"];

type AppKind = Declaration["app_kind"] | undefined;

const rgaaVersionOf = (audit: Audit, appKind?: AppKind): RgaaVersion =>
	requiresRgaa5(appKind)
		? "rgaa_5"
		: (rgaaVersionOptions.find((opt) => opt.value === audit?.rgaa_version)
				?.value ?? "rgaa_4");

// ── Réalisation de l'audit (slug `audit-general`) ───────────────────────────
// When the audit is realised, the date fields become required; otherwise they
// are irrelevant and left untouched.
export const auditGeneral = z
	.object({
		isAuditRealised: z.boolean().optional(),
		date: z.string().optional(),
		isInternal: z.boolean().optional(),
		realisedBy: z.string().optional(),
		rgaa_version: z.enum(rgaaVersionOptions.map((option) => option.value)),
		hasBlockingElements: z.boolean().optional(),
		rate: z.number().nullable(),
	})
	.superRefine((data, ctx) => {
		if (data.isAuditRealised === undefined) {
			ctx.addIssue({
				code: "custom",
				message: "La question de la réalisation de l'audit est requise",
				path: ["isAuditRealised"],
			});
		}

		if (data.isAuditRealised === true) {
			invalidDateIssue(ctx, ["date"], data.date ?? "");
			notFutureDateIssue(
				ctx,
				["date"],
				data.date ?? "",
				"La date de réalisation de l'audit ne peut pas être postérieure à la date du jour",
			);
			if (data.isInternal === undefined) {
				ctx.addIssue({
					code: "custom",
					message:
						"La question de la réalisation de l'audit en interne est requise",
					path: ["isInternal"],
				});
			}
			if (!data.realisedBy || data.realisedBy.trim() === "") {
				ctx.addIssue({
					code: "custom",
					message: "Le service ou l'entité ayant réalisé l'audit est requis",
					path: ["realisedBy"],
				});
			}
			if (data.rate === null) {
				ctx.addIssue({
					code: "custom",
					message: "Le taux de conformité est requis",
					path: ["rate"],
				});
			} else if (data.rate < 0 || data.rate > 100) {
				ctx.addIssue({
					code: "custom",
					message: "Le taux doit être entre 0 et 100",
					path: ["rate"],
				});
			}
			if (
				data.rgaa_version === "rgaa_5" &&
				data.hasBlockingElements === undefined
			) {
				ctx.addIssue({
					code: "custom",
					message: "La question des éléments bloquants est requise",
					path: ["hasBlockingElements"],
				});
			}
		}
	});

export type ZAuditGeneral = z.infer<typeof auditGeneral>;

export const auditGeneralDefaultValues: ZAuditGeneral = {
	isAuditRealised: undefined,
	date: "",
	isInternal: undefined,
	realisedBy: "",
	rgaa_version: "rgaa_4",
	hasBlockingElements: undefined,
	rate: null,
};

export const auditGeneralFormOptions = submitFormOptions(
	auditGeneralDefaultValues,
	auditGeneral,
);

export function auditToGeneralValues(
	audit: Audit,
	appKind?: AppKind,
): ZAuditGeneral {
	return {
		isAuditRealised: audit?.isRealised ?? undefined,
		date: audit?.date ? new Date(audit.date).toLocaleDateString("en-CA") : "",
		isInternal: audit?.isInternal ?? undefined,
		realisedBy: audit?.realisedBy ?? "",
		rgaa_version: rgaaVersionOf(audit, appKind),
		hasBlockingElements: audit?.hasBlockingElements ?? undefined,
		rate: audit?.rate ?? null,
	};
}

// ── Outils et environnements (slug `audit-outils`) ──────────────────────────
export const auditTools = z
	.object({
		// Carried from the `audit-general` answer, never edited here: it decides
		// whether the tools list is required.
		rgaa_version: z.enum(rgaaVersionOptions.map((option) => option.value)),
		usedTools: z.string(),
		testEnvironments: z.string(),
		technologies: z.string(),
	})
	.superRefine((data, ctx) => {
		const listIssue = (
			path: "usedTools" | "testEnvironments" | "technologies",
			required: boolean,
			requiredMessage: string,
		) => {
			const items = parseBulletList(data[path]);
			if (items === null)
				ctx.addIssue({
					code: "custom",
					message: LIST_FORMAT_MESSAGE,
					path: [path],
				});
			else if (required && items.length === 0)
				ctx.addIssue({
					code: "custom",
					message: requiredMessage,
					path: [path],
				});
		};
		listIssue(
			"usedTools",
			requiresUsedTools(data.rgaa_version),
			"Au moins un outil d'assistance est requis",
		);
		listIssue(
			"testEnvironments",
			true,
			"Au moins un environnement de test est requis",
		);
		listIssue("technologies", false, "");
	});

export type ZAuditTools = z.infer<typeof auditTools>;

export const auditToolsDefaultValues: ZAuditTools = {
	rgaa_version: "rgaa_4",
	usedTools: "",
	testEnvironments: "",
	technologies: "",
};

export const auditToolsFormOptions = submitFormOptions(
	auditToolsDefaultValues,
	auditTools,
);

const valueOf =
	(options: readonly { label: string; value: string }[]) => (item: string) =>
		options.find((option) => option.label === item)?.value ?? item;

/** The list lines back to the stored rows: a known label is saved as its option value, as before. */
export function auditToolsToPatch(values: ZAuditTools): {
	usedTools?: string[];
	testEnvironments?: string[];
	technologies?: string[];
} {
	return {
		usedTools: parseBulletList(values.usedTools)?.map(valueOf(toolOptions)),
		testEnvironments: parseBulletList(values.testEnvironments)?.map(
			valueOf(testEnvironmentOptions),
		),
		technologies: parseBulletList(values.technologies) ?? undefined,
	};
}

export function auditToToolsValues(
	audit: Audit,
	appKind?: AppKind,
): ZAuditTools {
	return {
		rgaa_version: rgaaVersionOf(audit, appKind),
		usedTools: toBulletList(
			(audit?.usedTools ?? []).map(
				(tool) =>
					toolOptions.find((opt) => opt.value === tool.name)?.label ??
					tool.name,
			),
		),
		testEnvironments: toBulletList(
			(audit?.testEnvironments ?? []).map(
				(env) =>
					testEnvironmentOptions.find((opt) => opt.value === env.name)?.label ??
					env.name,
			),
		),
		technologies: toBulletList(
			(audit?.technologies ?? []).map((technology) => technology.name),
		),
	};
}

// ── Échantillon audité (slug `audit-contenus`) ───────────────────────────────
export const auditContents = z.object({
	compliantElements: z
		.string()
		.min(1, { message: "Les éléments conformes sont requis" }),
});

export type ZAuditContents = z.infer<typeof auditContents>;

export const auditContentsDefaultValues: ZAuditContents = {
	compliantElements: "",
};

export const auditContentsFormOptions = submitFormOptions(
	auditContentsDefaultValues,
	auditContents,
);

export function auditToContentsValues(audit: Audit): ZAuditContents {
	return {
		compliantElements: audit?.compliantElements ?? "",
	};
}

// ── Contenus non accessibles (slug `audit-non-conformites`) ──────────────────
export const auditNonConformities = z
	.object({
		// Carried from the `audit-general` answer, never edited here: it decides
		// whether the blocking elements must be described.
		hasBlockingElements: z.boolean().optional(),
		blockingElements: z.string().optional(),
		nonCompliantElements: z.string().optional(),
		optionalElements: z.string().optional(),
		disproportionnedCharge: z.string().optional(),
	})
	.superRefine((data, ctx) => {
		if (data.hasBlockingElements === true && !data.blockingElements?.trim()) {
			ctx.addIssue({
				code: "custom",
				message: "Les éléments bloquants sont requis",
				path: ["blockingElements"],
			});
		}
	});

export type ZAuditNonConformities = z.infer<typeof auditNonConformities>;

export const auditNonConformitiesDefaultValues: ZAuditNonConformities = {
	hasBlockingElements: undefined,
	blockingElements: "",
	nonCompliantElements: "",
	optionalElements: "",
	disproportionnedCharge: "",
};

export const auditNonConformitiesFormOptions = submitFormOptions(
	auditNonConformitiesDefaultValues,
	auditNonConformities,
);

export function auditToNonConformitiesValues(
	audit: Audit,
): ZAuditNonConformities {
	return {
		hasBlockingElements: reportsBlockingElements(audit) || undefined,
		blockingElements: audit?.blockingElements ?? "",
		nonCompliantElements: audit?.nonCompliantElements ?? "",
		optionalElements: audit?.optionalElements ?? "",
		disproportionnedCharge: audit?.disproportionnedCharge ?? "",
	};
}
