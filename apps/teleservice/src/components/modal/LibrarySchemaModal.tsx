import { type Ref, useEffect, useMemo } from "react";
import type { Schema } from "~/payload/payload-types";
import { type ModalActions, useModal } from "~/hooks/useModal";
import { api } from "~/lib/api";
import { RequiredFieldsNotice } from "~/components/form/RequiredField";
import { useAppForm } from "~/forms/context";
import { SchemaForm as EntitySchemaForm } from "~/forms/schema/schemaForm";
import { schemaFormOptions, type ZSchema } from "~/forms/schema/schemaSchema";
import { handleFormSubmit } from "~/components/form/handleFormSubmit";

export type LibrarySchemaModalActions = ModalActions<Schema | undefined>;

interface LibrarySchemaModalProps {
	ref: Ref<LibrarySchemaModalActions>;
	onCreated?: (name: string) => void;
}

export function LibrarySchemaModal({
	ref,
	onCreated,
}: LibrarySchemaModalProps) {
	const { modal, params: editing } = useModal<Schema | undefined>({
		ref,
		onClose: () => {
			form.reset();
		},
	});

	const apiUtils = api.useUtils();

	const { mutateAsync: upsertSchema } = api.library.schema.upsert.useMutation({
		onSuccess: () => apiUtils.library.schema.list.invalidate(),
	});

	const defaultValues = useMemo<ZSchema>(
		() =>
			editing
				? {
						name: editing.name,
						url: editing.url ?? "",
						actionPlanUrls: (editing.actionPlanUrls ?? []).map((i) => ({
							name: i.name,
							url: i.url,
						})),
					}
				: schemaFormOptions.defaultValues,
		[editing],
	);

	const form = useAppForm({
		...schemaFormOptions,
		defaultValues,
		onSubmit: async ({ value }: { value: ZSchema }) => {
			await upsertSchema({
				values: value,
				id: editing?.id,
			});

			modal.close();

			if (!editing) onCreated?.(value.name);
		},
	});

	useEffect(() => {
		form.reset();
	}, [defaultValues]);

	return (
		<form onSubmit={handleFormSubmit(form)} noValidate>
			<modal.Component
				buttons={[
					{ children: "Annuler", type: "button" },
					{
						children: "Enregistrer",
						type: "submit",
						doClosesModal: false,
					},
				]}
				title={
					editing
						? "Modifier un schéma pluriannuel"
						: "Ajouter un schéma pluriannuel"
				}
			>
				<RequiredFieldsNotice />
				<EntitySchemaForm form={form} readOnly={false} />
			</modal.Component>
		</form>
	);
}
