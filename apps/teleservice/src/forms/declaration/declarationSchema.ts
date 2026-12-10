import z from "zod";
import { submitFormOptions } from "~/forms/formOptions";
import {
	notFutureDateIssue,
	optionalDateField,
	optionalUrlIssue,
	requiredIssue,
	requiredUrlIssue,
	shortText,
	urlText,
} from "~/forms/rules";
import { appKindOptions, mobilePlatformOptions } from "~/payload/selectOptions";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";

// Loose leaves shared by the strict form schema and the lenient autosave input;
// each layers its own rules on top.
const generalFields = z.object({
	organisation: shortText().meta({ kind: "select" }),
	kind: z.enum(appKindOptions.map((option) => option.value)).optional(),
	mobilePlatform: z
		.enum(mobilePlatformOptions.map((option) => option.value))
		.optional(),
	name: shortText(),
	url: urlText(),
	domain: shortText().meta({ kind: "select" }),
	firstPublishedAt: optionalDateField.optional(),
});

export const declarationGeneral = z.object({ general: generalFields });

export type ZDeclarationGeneral = z.infer<typeof declarationGeneral>;

export const declarationGeneralRefined = declarationGeneral.superRefine(
	(data, ctx) => {
		const g = data.general;
		requiredIssue(
			ctx,
			["general", "organisation"],
			g.organisation,
			"Le nom de l'organisation est requis",
		);
		requiredIssue(
			ctx,
			["general", "kind"],
			g.kind,
			"Le type de service est requis",
		);
		requiredIssue(
			ctx,
			["general", "name"],
			g.name,
			"Le nom de l'application est requis",
		);
		requiredIssue(
			ctx,
			["general", "domain"],
			g.domain,
			"Le secteur d’activité est requis",
		);
		if (g.kind === "website") requiredUrlIssue(ctx, ["general", "url"], g.url);
		else optionalUrlIssue(ctx, ["general", "url"], g.url);
		if (g.firstPublishedAt !== undefined) {
			requiredIssue(
				ctx,
				["general", "firstPublishedAt"],
				g.firstPublishedAt,
				"La date de publication initiale est requise",
			);
			notFutureDateIssue(
				ctx,
				["general", "firstPublishedAt"],
				g.firstPublishedAt,
				"La date de publication initiale ne peut pas être postérieure à la date du jour",
			);
		}
		if (g.kind === "mobile_app" && !g.mobilePlatform)
			ctx.addIssue({
				code: "custom",
				path: ["general", "mobilePlatform"],
				message: "La plateforme mobile est requise",
			});
	},
);

export const declarationGeneralDefaultValues: ZDeclarationGeneral = {
	general: {
		organisation: "",
		kind: undefined,
		mobilePlatform: undefined,
		name: "",
		url: "",
		domain: "",
		firstPublishedAt: "",
	},
};

export const declarationGeneralFormOptions = submitFormOptions(
	declarationGeneralDefaultValues,
	declarationGeneralRefined,
);

/** Maps a persisted declaration to this form's values. Keep in sync with the
 *  schema above so the deposit gate validates the exact shape the form feeds. */
export function declarationToGeneralValues(
	declaration: PopulatedDeclaration,
): ZDeclarationGeneral {
	return {
		general: {
			organisation: declaration.entity?.name ?? "",
			kind: declaration.app_kind ?? undefined,
			mobilePlatform: declaration.mobile_platform ?? undefined,
			name: declaration.name ?? "",
			url: declaration.url ?? "",
			domain: declaration.domain ?? "",
			// A manual declaration was never published elsewhere: its first deposit dates it.
			firstPublishedAt:
				declaration.fromSource === "manual"
					? undefined
					: declaration.first_published_at
						? declaration.first_published_at.slice(0, 10)
						: "",
		},
	};
}
