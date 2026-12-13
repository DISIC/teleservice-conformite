import type { Payload } from "payload";
import z from "zod";
import { NO_AUDIT } from "~/domain/declaration/deposited/noAudit";
import { requiresRgaa5 } from "~/domain/declaration/rgaaVersion";
import type { LibrarySectionKind } from "~/domain/declaration/sourceMode";
import {
	getDeclarationStatus,
	statusAfterEdit,
} from "~/domain/declaration/status";
import { contactDraft } from "~/forms/contact/contactSchema";
import { declarationGeneral } from "~/forms/declaration/declarationSchema";
import { schemaDraft } from "~/forms/schema/schemaSchema";
import type { Declaration } from "~/payload/payload-types";
import { kindOptions } from "~/payload/selectOptions";
import type { PopulatedDeclaration } from "./payload-helper";
import {
	boundedList,
	longText,
	optionalDateField,
	shortText,
} from "~/forms/rules";

/** The four data groups a Section save writes; Audit Sub-sections are slices of one. */
export type SectionKind = "infos" | "audit" | LibrarySectionKind;

// Any one Sub-section slice may arrive alone; `isRealised` is never inferred from other fields.
export const auditPatch = z.object({
	isRealised: z.boolean().optional(),
	date: optionalDateField.optional(),
	isInternal: z.boolean().optional(),
	realisedBy: shortText().optional(),
	rgaa_version: z.enum(["rgaa_4", "rgaa_5"]).optional(),
	rate: z.number().nullable().optional(),
	hasBlockingElements: z.boolean().optional(),
	blockingElements: longText().optional(),
	compliantElements: longText().optional(),
	nonCompliantElements: longText().optional(),
	disproportionnedCharge: longText().optional(),
	optionalElements: longText().optional(),
	usedTools: boundedList(shortText()).optional(),
	testEnvironments: boundedList(shortText()).optional(),
	technologies: boundedList(shortText()).optional(),
});

export const SECTION_PATCH = {
	infos: declarationGeneral.shape.general,
	audit: auditPatch,
	contact: contactDraft,
	schema: schemaDraft,
} as const satisfies Record<SectionKind, z.ZodType>;

export type SectionPatch<K extends SectionKind> = z.infer<
	(typeof SECTION_PATCH)[K]
>;

/** Row fields a save may write; relations are never touched here. */
export type DeclarationRowData = Partial<
	Omit<Declaration, "id" | "entity" | "created_by">
>;

type SectionMerger<K extends SectionKind> = (
	current: PopulatedDeclaration,
	patch: SectionPatch<K>,
) => DeclarationRowData;

const MERGERS: { [K in SectionKind]: SectionMerger<K> } = {
	infos: (current, general) => ({
		// Sequential autosave persists partials: a cleared required field keeps its saved value.
		...(general.name ? { name: general.name } : {}),
		...(kindOptions.some((option) => option.value === general.domain)
			? { domain: general.domain as Declaration["domain"] }
			: {}),
		...(general.kind
			? {
					app_kind: general.kind,
					mobile_platform:
						general.kind === "mobile_app" ? general.mobilePlatform : null,
				}
			: {}),
		...(requiresRgaa5(general.kind) &&
			current.audit?.isRealised &&
			current.audit.rgaa_version !== "rgaa_5" && {
				audit: { ...current.audit, rgaa_version: "rgaa_5" as const },
			}),
		url: general.url,
		// The initial publication date is frozen by the first deposit action.
		...(general.firstPublishedAt && getDeclarationStatus(current) === "draft"
			? { first_published_at: general.firstPublishedAt }
			: {}),
	}),
	audit: (current, patch) => {
		const values = requiresRgaa5(current.app_kind)
			? { ...patch, rgaa_version: "rgaa_5" as const }
			: patch;
		const { usedTools, testEnvironments, technologies, date, ...scalars } =
			values;
		return {
			audit: {
				...current.audit,
				...scalars,
				...(date !== undefined && { date: date || null }),
				...(usedTools !== undefined && {
					usedTools: usedTools.map((name) => ({ name })),
				}),
				...(testEnvironments !== undefined && {
					testEnvironments: testEnvironments.map((name) => ({ name })),
				}),
				...(technologies !== undefined && {
					technologies: technologies.map((name) => ({ name })),
				}),
				// A fully conformant audit has no non-conformities to declare.
				...(values.rate === 100 && { nonCompliantElements: null }),
				// Blocking elements are an RGAA 5 notion: RGAA 4 drops the answer with it.
				...(values.rgaa_version === "rgaa_4" && {
					hasBlockingElements: null,
					blockingElements: null,
				}),
				...(values.hasBlockingElements === false && {
					blockingElements: null,
				}),
				// "Non réalisé" invalidates every audit detail on the row.
				...(values.isRealised === false && NO_AUDIT),
				toVerify: false,
			},
		};
	},
	// A custom save owns its content: it detaches any Library parent.
	contact: (current, values) => ({
		contact: { ...current.contact, ...values, parent: null, toVerify: false },
	}),
	schema: (current, values) => ({
		schema: {
			...current.schema,
			...values,
			parent: null,
			skipped: false,
			toVerify: false,
		},
	}),
};

/** Every Declaration content write ends here: the status is derived from the
 *  row as it will be written, so content and status land in one update. */
export async function writeDeclaration(
	payload: Payload,
	declaration: PopulatedDeclaration,
	data: DeclarationRowData,
): Promise<PopulatedDeclaration> {
	const next: PopulatedDeclaration = { ...declaration, ...data };
	const status = statusAfterEdit(next);

	const updated = await payload.update({
		collection: "declarations",
		id: declaration.id,
		depth: 0,
		data: status === declaration.status ? data : { ...data, status },
	});

	return {
		...updated,
		created_by: declaration.created_by,
		entity: declaration.entity,
	};
}

/** Saves one Section: merge the patch under that Section's rules, then write. */
export function saveSection<K extends SectionKind>(
	payload: Payload,
	declaration: PopulatedDeclaration,
	kind: K,
	patch: SectionPatch<K>,
): Promise<PopulatedDeclaration> {
	const merge = MERGERS[kind] as SectionMerger<K>;
	return writeDeclaration(payload, declaration, merge(declaration, patch));
}
