import type { ReactNode } from "react";
import type { SubmittableForm } from "~/components/form/handleFormSubmit";
import { ContactTypeForm } from "~/forms/contact/contactForm";
import {
	contactFormOptions,
	type ZContactForm,
} from "~/forms/contact/contactSchema";
import { useAppForm } from "~/forms/context";
import { SchemaForm } from "~/forms/schema/schemaForm";
import { schemaFormOptions, type ZSchema } from "~/forms/schema/schemaSchema";
import { api } from "~/lib/api";
import type { Contact, Schema } from "~/payload/payload-types";
import type { LibrarySectionKind } from "~/server/api/routers/library";

type KindTypes = {
	contact: { item: Contact; values: ZContactForm };
	schema: { item: Schema; values: ZSchema };
};

export type LibraryItem<K extends LibrarySectionKind> = KindTypes[K]["item"];

type EditorArgs<Values> = {
	defaultValues: Values;
	onSubmit: (values: Values) => Promise<void>;
};

type LibraryKind<Item, Values> = {
	modalTitle: { create: string; edit: string };
	emptyValues: Values;
	toValues: (item: Item) => Values;
	useEditor: (args: EditorArgs<Values>) => {
		form: SubmittableForm & { reset: () => void };
		fields: ReactNode;
	};
	useUpsert: () => (input: { values: Values; id?: number }) => Promise<unknown>;
};

export const LIBRARY_KINDS: {
	[K in LibrarySectionKind]: LibraryKind<
		KindTypes[K]["item"],
		KindTypes[K]["values"]
	>;
} = {
	contact: {
		modalTitle: { create: "Ajouter un contact", edit: "Modifier un contact" },
		emptyValues: contactFormOptions.defaultValues,
		toValues: (item) => ({
			name: item.name,
			email: item.email ?? "",
			url: item.url ?? "",
		}),
		useEditor: ({ defaultValues, onSubmit }) => {
			const form = useAppForm({
				...contactFormOptions,
				defaultValues,
				onSubmit: ({ value }) => onSubmit(value),
			});
			return {
				form,
				fields: <ContactTypeForm form={form} readOnly={false} />,
			};
		},
		useUpsert: () => {
			const utils = api.useUtils();
			return api.library.contact.upsert.useMutation({
				onSuccess: () => utils.library.contact.list.invalidate(),
			}).mutateAsync;
		},
	},
	schema: {
		modalTitle: {
			create: "Ajouter un schéma pluriannuel",
			edit: "Modifier un schéma pluriannuel",
		},
		emptyValues: schemaFormOptions.defaultValues,
		toValues: (item) => ({
			name: item.name,
			url: item.url ?? "",
			actionPlanUrls: (item.actionPlanUrls ?? []).map((plan) => ({
				name: plan.name,
				url: plan.url,
			})),
		}),
		useEditor: ({ defaultValues, onSubmit }) => {
			const form = useAppForm({
				...schemaFormOptions,
				defaultValues,
				onSubmit: ({ value }) => onSubmit(value),
			});
			return {
				form,
				fields: <SchemaForm form={form} readOnly={false} />,
			};
		},
		useUpsert: () => {
			const utils = api.useUtils();
			return api.library.schema.upsert.useMutation({
				onSuccess: () => utils.library.schema.list.invalidate(),
			}).mutateAsync;
		},
	},
};
