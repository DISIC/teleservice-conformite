import { type Ref, useEffect, useMemo } from "react";
import { handleFormSubmit } from "~/components/form/handleFormSubmit";
import { RequiredFieldsNotice } from "~/components/form/RequiredField";
import { LIBRARY_KINDS, type LibraryItem } from "~/components/library/kinds";
import { type ModalActions, useModal } from "~/hooks/useModal";
import type { LibrarySectionKind } from "~/server/api/routers/library";

export type LibraryModalActions<K extends LibrarySectionKind> = ModalActions<
	LibraryItem<K> | undefined
>;

interface LibraryModalProps<K extends LibrarySectionKind> {
	kind: K;
	ref: Ref<LibraryModalActions<K>>;
	onCreated?: (name: string) => void;
}

export function LibraryModal<K extends LibrarySectionKind>({
	kind,
	ref,
	onCreated,
}: LibraryModalProps<K>) {
	const libraryKind = LIBRARY_KINDS[kind];
	const { modal, params: editing } = useModal<LibraryItem<K> | undefined>({
		ref,
		onClose: () => {
			form.reset();
		},
	});

	const upsert = libraryKind.useUpsert();

	const defaultValues = useMemo(
		() => (editing ? libraryKind.toValues(editing) : libraryKind.emptyValues),
		[editing, libraryKind],
	);

	const { form, fields } = libraryKind.useEditor({
		defaultValues,
		onSubmit: async (values) => {
			await upsert({ values, id: editing?.id });

			modal.close();

			if (!editing) onCreated?.(values.name);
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
					editing ? libraryKind.modalTitle.edit : libraryKind.modalTitle.create
				}
			>
				<RequiredFieldsNotice />
				{fields}
			</modal.Component>
		</form>
	);
}
