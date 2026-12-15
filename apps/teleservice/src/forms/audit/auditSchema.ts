import z from "zod";

import {
	type RgaaVersion,
	reportsBlockingElements,
	requiresRgaa5,
} from "~/domain/declaration/rgaaVersion";
import type { Declaration } from "~/payload/payload-types";
import { submitFormOptions } from "~/forms/formOptions";
import {
	invalidDateIssue,
	LIST_FORMAT_MESSAGE,
	LIST_ITEM_TOO_LONG_MESSAGE,
	LIST_MAX,
	LIST_TOO_LONG_MESSAGE,
	longText,
	notFutureDateIssue,
	parseBulletList,
	SHORT_TEXT_MAX,
	shortText,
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
		realisedBy: shortText().optional(),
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
const bulletList = (requiredMessage?: string) =>
	longText().superRefine((text, ctx) => {
		const items = parseBulletList(text);
		if (items === null)
			ctx.addIssue({ code: "custom", message: LIST_FORMAT_MESSAGE });
		else if (requiredMessage && items.length === 0)
			ctx.addIssue({ code: "custom", message: requiredMessage });
		// Same bounds as the server's audit patch, so an oversized list fails on its field.
		else if (items.length > LIST_MAX)
			ctx.addIssue({ code: "custom", message: LIST_TOO_LONG_MESSAGE });
		else if (items.some((item) => item.length > SHORT_TEXT_MAX))
			ctx.addIssue({ code: "custom", message: LIST_ITEM_TOO_LONG_MESSAGE });
	});

// Shapes list fields in form order, so errors read top to bottom.
const auditToolsCommon = {
	testEnvironments: bulletList("Au moins un environnement de test est requis"),
};

// RGAA 4 also declares the technologies of the site and the assistive tools.
const auditToolsRgaa4 = z.object({
	rgaa_version: z.literal("rgaa_4"),
	technologies: bulletList("Au moins une technologie est requise"),
	usedTools: bulletList("Au moins un outil d'assistance est requis"),
	...auditToolsCommon,
});

// RGAA 5 has neither: their saved values are kept, never checked.
const auditToolsRgaa5 = z.object({
	rgaa_version: z.literal("rgaa_5"),
	technologies: longText(),
	usedTools: longText(),
	...auditToolsCommon,
});

// `rgaa_version` is carried from the `audit-general` answer, never edited here.
export const auditTools = z.discriminatedUnion("rgaa_version", [
	auditToolsRgaa4,
	auditToolsRgaa5,
]);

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

export function auditToolsToPatch(values: ZAuditTools): {
	usedTools?: string[];
	testEnvironments?: string[];
	technologies?: string[];
} {
	const testEnvironments = parseBulletList(values.testEnvironments)?.map(
		valueOf(testEnvironmentOptions),
	);
	if (values.rgaa_version === "rgaa_5") return { testEnvironments };
	return {
		testEnvironments,
		usedTools: parseBulletList(values.usedTools)?.map(valueOf(toolOptions)),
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
	compliantElements: longText().min(1, {
		message: "Les éléments conformes sont requis",
	}),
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
		blockingElements: longText().optional(),
		nonCompliantElements: longText().optional(),
		optionalElements: longText().optional(),
		disproportionnedCharge: longText().optional(),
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
