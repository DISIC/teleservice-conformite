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
import type { Contact } from "~/payload/payload-types";
import { useAccessibleModal } from "~/hooks/useAccessibleModal";
import { api } from "~/lib/api";
import { ContactTypeForm } from "~/forms/contact/contactForm";
import {
	contactFormOptions,
	type ZContactForm,
} from "~/forms/contact/contactSchema";
import { RequiredFieldsNotice } from "~/components/form/RequiredField";
import { useAppForm } from "~/forms/context";
import { handleFormSubmit } from "~/components/form/handleFormSubmit";

export type LibraryContactModalActions = {
	open: (contact?: Contact | null) => void;
};

interface LibraryContactModalProps {
	ref: Ref<LibraryContactModalActions>;
	onCreated?: (name: string) => void;
}

export function LibraryContactModal({
	ref,
	onCreated,
}: LibraryContactModalProps) {
	const id = useId();

	const [modal] = useState(() =>
		createModal({
			id: `libraryContactModal-${id}`,
			isOpenedByDefault: false,
		}),
	);

	const openModal = useAccessibleModal(modal);

	const [editing, setEditing] = useState<Contact | null>(null);

	const apiUtils = api.useUtils();

	const { mutateAsync: upsertContact } = api.library.upsertContact.useMutation({
		onSuccess: () => apiUtils.library.listContacts.invalidate(),
	});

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
			setEditing(null);
		},
	});

	useImperativeHandle(
		ref,
		() => ({
			open: (contact) => {
				setEditing(contact ?? null);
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
				title={editing ? "Modifier un contact" : "Ajouter un contact"}
			>
				<RequiredFieldsNotice />
				<ContactTypeForm form={form} readOnly={false} />
			</modal.Component>
		</form>
	);
}
