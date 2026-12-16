import { type Ref, useEffect, useMemo } from "react";
import type { Contact } from "~/payload/payload-types";
import { type ModalActions, useModal } from "~/hooks/useModal";
import { api } from "~/lib/api";
import { ContactTypeForm } from "~/forms/contact/contactForm";
import {
	contactFormOptions,
	type ZContactForm,
} from "~/forms/contact/contactSchema";
import { RequiredFieldsNotice } from "~/components/form/RequiredField";
import { useAppForm } from "~/forms/context";
import { handleFormSubmit } from "~/components/form/handleFormSubmit";

export type LibraryContactModalActions = ModalActions<Contact | undefined>;

interface LibraryContactModalProps {
	ref: Ref<LibraryContactModalActions>;
	onCreated?: (name: string) => void;
}

export function LibraryContactModal({
	ref,
	onCreated,
}: LibraryContactModalProps) {
	const { modal, params: editing } = useModal<Contact | undefined>({
		ref,
		onClose: () => {
			form.reset();
		},
	});

	const apiUtils = api.useUtils();

	const { mutateAsync: upsertContact } = api.library.contact.upsert.useMutation(
		{
			onSuccess: () => apiUtils.library.contact.list.invalidate(),
		},
	);

	const defaultValues = useMemo<ZContactForm>(
		() =>
			editing
				? {
						name: editing.name,
						email: editing.email ?? "",
						url: editing.url ?? "",
					}
				: contactFormOptions.defaultValues,
		[editing],
	);

	const form = useAppForm({
		...contactFormOptions,
		defaultValues,
		onSubmit: async ({ value }: { value: ZContactForm }) => {
			await upsertContact({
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
				title={editing ? "Modifier un contact" : "Ajouter un contact"}
			>
				<RequiredFieldsNotice />
				<ContactTypeForm form={form} readOnly={false} />
			</modal.Component>
		</form>
	);
}
