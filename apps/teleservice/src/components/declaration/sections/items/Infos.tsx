import type { ComponentProps } from "react";
import { DeclarationGeneralForm } from "~/forms/declaration/declarationForm";
import {
	declarationGeneralRefined,
	declarationToGeneralValues,
	type ZDeclarationGeneral,
} from "~/forms/declaration/declarationSchema";
import { isValidDate } from "~/forms/rules";
import { api } from "~/lib/api";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";
import { defineSection } from "../defineSection";

type InfosFormApi = ComponentProps<typeof DeclarationGeneralForm>["form"];

// Only a Declaration imported from an online one is checked against the sites already deposited.
function InfosForm({
	form,
	readOnly,
	showFirstPublishedAt,
	declaration,
}: {
	form: InfosFormApi;
	readOnly: boolean;
	showFirstPublishedAt: boolean;
	declaration: PopulatedDeclaration;
}) {
	const utils = api.useUtils();
	return (
		<DeclarationGeneralForm
			form={form}
			readOnly={readOnly}
			showFirstPublishedAt={showFirstPublishedAt}
			isSiteAlreadyDeposited={
				declaration.fromSource === "manual"
					? undefined
					: (url) =>
							utils.declaration.isSiteAlreadyDeposited.fetch({
								declarationId: declaration.id,
								url,
							})
			}
		/>
	);
}

export const infosSection = defineSection<ZDeclarationGeneral, InfosFormApi>({
	slug: "infos",
	schema: declarationGeneralRefined,
	toValues: declarationToGeneralValues,
	useSave: (declaration, options) => {
		const { mutateAsync, isPending } =
			api.declaration.update.useMutation(options);
		return {
			save: (value) =>
				mutateAsync({
					declarationId: declaration.id,
					general: {
						...value.general,
						firstPublishedAt: isValidDate(value.general.firstPublishedAt)
							? value.general.firstPublishedAt
							: "",
					},
				}),
			isPending,
		};
	},
	renderForm: ({ form, readOnly, mode, declaration }) => (
		<InfosForm
			form={form}
			readOnly={readOnly}
			showFirstPublishedAt={
				mode === "sequential" && declaration.fromSource !== "manual"
			}
			declaration={declaration}
		/>
	),
});
