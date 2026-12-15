import { fr } from "@codegouvfr/react-dsfr";
import Alert from "@codegouvfr/react-dsfr/Alert";
import { createModal } from "@codegouvfr/react-dsfr/Modal";
import { useIsModalOpen } from "@codegouvfr/react-dsfr/Modal/useIsModalOpen";
import { useStore } from "@tanstack/react-form";
import { type Ref, useId, useImperativeHandle, useState } from "react";
import { tss } from "tss-react";
import z from "zod";
import { RequiredFieldsNotice } from "~/components/form/RequiredField";
import { api, type RouterOutputs } from "~/lib/api";
import { useAppForm } from "~/forms/context";
import { optionalUrlIssue, requiredIssue } from "~/forms/rules";
import { handleFormSubmit } from "~/components/form/handleFormSubmit";
import { useAccessibleModal } from "~/hooks/useAccessibleModal";

export type UpdateAuditFromAraModalActions = {
	open: () => void;
};

export type AraFetchedData =
	RouterOutputs["declaration"]["getInfoFromAra"]["data"];

const updateAuditFromAraFormSchema = z
	.object({ araUrl: z.string() })
	.superRefine((data, ctx) => {
		requiredIssue(
			ctx,
			["araUrl"],
			data.araUrl,
			"L'URL de l'audit Ara est requise",
		);
		optionalUrlIssue(ctx, ["araUrl"], data.araUrl);
	});

type UpdateAuditFromAraForm = z.infer<typeof updateAuditFromAraFormSchema>;

interface UpdateAuditFromAraModalProps {
	onAraDataFetched: (data: AraFetchedData) => void;
	ref: Ref<UpdateAuditFromAraModalActions>;
}

export function UpdateAuditFromAraModal({
	onAraDataFetched,
	ref,
}: UpdateAuditFromAraModalProps) {
	const { classes } = useStyles();
	const id = useId();

	const [modal] = useState(() =>
		createModal({
			id: `updateAuditFromAraModal-${id}`,
			isOpenedByDefault: false,
		}),
	);

	const {
		mutateAsync: getInfoFromAra,
		isPending,
		isError,
	} = api.declaration.getInfoFromAra.useMutation();

	const form = useAppForm({
		defaultValues: { araUrl: "" } as UpdateAuditFromAraForm,
		validators: { onSubmit: updateAuditFromAraFormSchema },
		onSubmit: async ({ value }) => {
			const araId = value.araUrl.slice(value.araUrl.lastIndexOf("/") + 1);
			const result = await getInfoFromAra({ id: araId });
			if (result?.data) {
				onAraDataFetched(result.data);
				modal.close();
				form.reset();
			}
		},
	});

	const canSubmit = useStore(
		form.store,
		(state) => state.isValid && !state.isPristine,
	);

	const openModal = useAccessibleModal(modal);

	useImperativeHandle(
		ref,
		() => ({
			open: () => {
				form.reset();
				openModal();
			},
		}),
		[form, openModal],
	);

	useIsModalOpen(modal, {
		onConceal: () => {
			form.reset();
		},
	});

	return (
		<form onSubmit={handleFormSubmit(form)} noValidate>
			<modal.Component
				buttons={[
					{ children: "Annuler", type: "button", disabled: isPending },
					{
						children: "Mettre à jour les informations",
						type: "submit",
						doClosesModal: false,
						disabled: isPending || !canSubmit,
					},
				]}
				title="Mettre à jour depuis Ara"
			>
				<RequiredFieldsNotice />
				<section id="modal-header" className={classes.modalHeader}>
					{(isPending || isError) && (
						<Alert
							small
							severity={isError ? "error" : "info"}
							description={
								isError
									? "Une erreur est survenue dans l’import. Nous vous invitons a réessayer."
									: "Importation en cours, cela peut prendre quelques secondes"
							}
						/>
					)}
					<p className={classes.modalSubheading}>
						<strong>L’intégralité des informations</strong> d’audit, de contact
						et de plans d’action <strong>seront mises à jour</strong>.
					</p>
				</section>
				<form.AppField name="araUrl">
					{(field) => (
						<field.TextField
							label="URL de la déclaration Ara (obligatoire)"
							hintText="Format attendu : https://ara.numerique.gouv.fr/declaration/xxxxxxx"
							nativeInputProps={{ type: "url" }}
							required
						/>
					)}
				</form.AppField>
			</modal.Component>
		</form>
	);
}

const useStyles = tss.withName("UpdateAuditFromAraModal").create({
	modalHeader: {
		display: "flex",
		flexDirection: "column",
		gap: fr.spacing("6v"),
	},
	modalHeading: {
		fontSize: "1.5rem",
		lineHeight: "2rem",
		marginBottom: 0,
	},
	modalSubheading: {
		fontWeight: 400,
	},
});
