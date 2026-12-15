import { createModal } from "@codegouvfr/react-dsfr/Modal";
import { useIsModalOpen } from "@codegouvfr/react-dsfr/Modal/useIsModalOpen";
import {
	type Ref,
	useEffect,
	useId,
	useImperativeHandle,
	useMemo,
	useState,
} from "react";
import type { Schema } from "~/payload/payload-types";
import { useAccessibleModal } from "~/hooks/useAccessibleModal";
import { api } from "~/lib/api";
import { RequiredFieldsNotice } from "~/components/form/RequiredField";
import { useAppForm } from "~/forms/context";
import { SchemaForm as EntitySchemaForm } from "~/forms/schema/schemaForm";
import { schemaFormOptions, type ZSchema } from "~/forms/schema/schemaSchema";
import { handleFormSubmit } from "~/components/form/handleFormSubmit";

export type LibrarySchemaModalActions = {
	open: (schema?: Schema | null) => void;
};

interface LibrarySchemaModalProps {
	ref: Ref<LibrarySchemaModalActions>;
	onCreated?: (name: string) => void;
}

export function LibrarySchemaModal({
	ref,
	onCreated,
}: LibrarySchemaModalProps) {
	const id = useId();

	const [modal] = useState(() =>
		createModal({
			id: `librarySchemaModal-${id}`,
			isOpenedByDefault: false,
		}),
	);

	const openModal = useAccessibleModal(modal);

	const [editing, setEditing] = useState<Schema | null>(null);

	const apiUtils = api.useUtils();

	const { mutateAsync: upsertSchema } = api.library.upsertSchema.useMutation({
		onSuccess: () => apiUtils.library.listSchemas.invalidate(),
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

			setEditing(null);
		},
	});

	useImperativeHandle(
		ref,
		() => ({
			open: (schema) => {
				setEditing(schema ?? null);
				openModal();
			},
		}),
		[openModal],
	);

	useEffect(() => {
		form.reset();
	}, [defaultValues]);

	useIsModalOpen(modal, {
		onConceal: () => {
			setEditing(null);
			form.reset();
		},
	});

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
