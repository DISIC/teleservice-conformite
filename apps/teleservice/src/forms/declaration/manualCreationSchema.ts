import z from "zod";
import { requiredUrlIssue, shortText, urlText } from "~/forms/rules";
import { mobilePlatformOptions } from "~/payload/selectOptions";

export const manualNameSchema = z.object({
	name: shortText()
		.trim()
		.min(1, { message: "Le nom du service numérique est requis" }),
});

export type ZManualName = z.infer<typeof manualNameSchema>;

// "Autre" is never offered when creating a declaration.
export const manualKindSchema = z
	.object({
		kind: z.enum(["website", "mobile_app"]).optional(),
		url: urlText(),
		mobilePlatform: z
			.enum(mobilePlatformOptions.map((option) => option.value))
			.optional(),
	})
	.superRefine((data, ctx) => {
		if (!data.kind)
			ctx.addIssue({
				code: "custom",
				path: ["kind"],
				message: "Le type de service est requis",
			});
		if (data.kind === "website") requiredUrlIssue(ctx, ["url"], data.url);
		if (data.kind === "mobile_app" && !data.mobilePlatform)
			ctx.addIssue({
				code: "custom",
				path: ["mobilePlatform"],
				message: "La plateforme mobile est requise",
			});
	});

export type ZManualKind = z.infer<typeof manualKindSchema>;

export const manualCreationInput = z
	.object({
		name: manualNameSchema.shape.name,
		kind: z.enum(["website", "mobile_app"]),
		url: urlText().optional(),
		mobilePlatform: manualKindSchema.shape.mobilePlatform,
	})
	.superRefine((data, ctx) => {
		if (data.kind === "website") requiredUrlIssue(ctx, ["url"], data.url ?? "");
		if (data.kind === "mobile_app" && !data.mobilePlatform)
			ctx.addIssue({
				code: "custom",
				path: ["mobilePlatform"],
				message: "La plateforme mobile est requise",
			});
	});
