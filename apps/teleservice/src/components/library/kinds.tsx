import DataVisualization from "@codegouvfr/react-dsfr/picto/DataVisualization";
import NationalIdentityCard from "@codegouvfr/react-dsfr/picto/NationalIdentityCard";
import type { ComponentType, ReactNode } from "react";
import type { SubmittableForm } from "~/components/form/handleFormSubmit";
import { ContactItemBody } from "~/components/library/ContactItemBody";
import { SchemaItemBody } from "~/components/library/SchemaItemBody";
import { CONTACT_FAQ, SCHEMA_FAQ } from "~/components/ui/emptyStateFaq";
import type { FaqItem } from "~/components/ui/EmptyState";
import { ContactTypeForm } from "~/forms/contact/contactForm";
import {
	contactFormOptions,
	declarationToContactValues,
	type ZContactForm,
} from "~/forms/contact/contactSchema";
import { useAppForm } from "~/forms/context";
import { SchemaForm } from "~/forms/schema/schemaForm";
import {
	declarationToSchemaValues,
	schemaFormOptions,
	type ZSchema,
} from "~/forms/schema/schemaSchema";
import { api } from "~/lib/api";
import type { Contact, Schema } from "~/payload/payload-types";
import type { LibrarySectionKind } from "~/server/api/routers/library";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";

type KindTypes = {
	contact: { item: Contact; values: ZContactForm };
	schema: { item: Schema; values: ZSchema };
};

export type LibraryItem<K extends LibrarySectionKind> = KindTypes[K]["item"];

type EditorArgs<Values> = {
	defaultValues: Values;
	onSubmit: (values: Values) => Promise<void>;
};

type SavedDeclaration = { data: PopulatedDeclaration };

type LibraryKindDescriptor<Item, Values> = {
	noun: string;
	page: {
		title: string;
		Pictogram: ComponentType<{ fontSize?: string }>;
		addLabel: string;
		emptyTitle: string;
		emptyDescription: string;
		faq: FaqItem[];
		listTitle: string;
		created: (name: string) => string;
		deleted: string;
		confirmDelete: {
			title: string;
			confirmLabel: string;
			description: (name: string) => ReactNode;
		};
		definitionList: boolean;
		ItemBody: ComponentType<{ item: Item }>;
	};
	link: {
		label: string;
		placeholder: string;
		hint: (item: Item) => string;
	};
	useList: (options?: { enabled?: boolean }) => {
		data?: Item[];
		isLoading: boolean;
		isFetching: boolean;
	};
	useLinkActions: (onSaved: (saved: SavedDeclaration) => unknown) => {
		link: (input: { parentId: number; declarationId: number }) => void;
		detach: (declaration: PopulatedDeclaration) => void;
	};
	useDelete: (callbacks: {
		onSuccess: () => void;
		onError: (message: string) => void;
	}) => {
		mutate: (
			variables: { id: number },
			options: { onError: () => void },
		) => void;
	};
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
	[K in LibrarySectionKind]: LibraryKindDescriptor<
		KindTypes[K]["item"],
		KindTypes[K]["values"]
	>;
} = {
	contact: {
		noun: "contact",
		page: {
			title: "Mes points de contacts accessibilité",
			Pictogram: NationalIdentityCard,
			addLabel: "Ajouter un point de contact",
			emptyTitle: "Vous n’avez aucun point de contact enregistré",
			emptyDescription:
				"Centralisez et gérez ici les points de contacts nécessaires à vos déclarations d’accessibilité.",
			faq: CONTACT_FAQ,
			listTitle: "Liste de mes points de contact",
			created: (name) => `Le contact « ${name} » a été ajouté avec succès`,
			deleted: "Votre contact a été supprimé avec succès",
			confirmDelete: {
				title: "Supprimer le contact",
				confirmLabel: "Supprimer le contact",
				description: (name) => (
					<>
						<p>
							Êtes-vous sûr de vouloir supprimer le contact{" "}
							<strong>{name}</strong> ? Cette action est irréversible.
						</p>
						<p>
							Les déclarations liées à ce contact conservent les informations
							déjà renseignées, mais ne seront plus mises à jour depuis votre
							bibliothèque.
						</p>
					</>
				),
			},
			definitionList: true,
			ItemBody: ContactItemBody,
		},
		link: {
			label: "Sélectionner un point de contact",
			placeholder: "Sélectionner un point de contact",
			hint: (item) => item.email || item.url || "",
		},
		useList: (options) => api.library.contact.list.useQuery(undefined, options),
		useLinkActions: (onSaved) => {
			const link = api.library.contact.link.useMutation({ onSuccess: onSaved });
			const upsert = api.contact.upsert.useMutation({ onSuccess: onSaved });
			return {
				link: link.mutate,
				detach: (declaration) =>
					upsert.mutate({
						values: declarationToContactValues(declaration),
						declarationId: declaration.id,
					}),
			};
		},
		useDelete: ({ onSuccess, onError }) => {
			const utils = api.useUtils();
			return api.library.contact.delete.useMutation({
				onSuccess: () => {
					onSuccess();
					return utils.library.contact.list.invalidate();
				},
				onError: (e) => onError(e.message),
			});
		},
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
		noun: "schéma",
		page: {
			title: "Mes schémas pluriannuels et plans d’actions",
			Pictogram: DataVisualization,
			addLabel: "Ajouter un schéma",
			emptyTitle: "Vous n’avez aucun schéma pluriannuel enregistré",
			emptyDescription:
				"Centralisez et gérez les schémas pluriannuels et plans d’actions nécessaires à vos déclarations d’accessibilité.",
			faq: SCHEMA_FAQ,
			listTitle: "Liste de mes schémas pluriannuels",
			created: (name) => `Le schéma « ${name} » a été ajouté avec succès`,
			deleted: "Votre schéma a été supprimé avec succès",
			confirmDelete: {
				title: "Supprimer le schéma pluriannuel",
				confirmLabel: "Supprimer le schéma",
				description: (name) => (
					<>
						<p>
							Êtes-vous sûr de vouloir supprimer le schéma{" "}
							<strong>{name}</strong> et ses plans d'action associés ? Cette
							action est irréversible.
						</p>
						<p>
							Les déclarations liées à ce schéma conservent les informations
							déjà renseignées, mais ne seront plus mises à jour depuis votre
							bibliothèque.
						</p>
					</>
				),
			},
			definitionList: false,
			ItemBody: SchemaItemBody,
		},
		link: {
			label: "Utiliser un schéma de votre bibliothèque",
			placeholder: "Sélectionner un schéma",
			hint: (item) => item.url || "",
		},
		useList: (options) => api.library.schema.list.useQuery(undefined, options),
		useLinkActions: (onSaved) => {
			const link = api.library.schema.link.useMutation({ onSuccess: onSaved });
			const upsert = api.schema.upsert.useMutation({ onSuccess: onSaved });
			return {
				link: link.mutate,
				detach: (declaration) =>
					upsert.mutate({
						values: declarationToSchemaValues(declaration),
						declarationId: declaration.id,
					}),
			};
		},
		useDelete: ({ onSuccess, onError }) => {
			const utils = api.useUtils();
			return api.library.schema.delete.useMutation({
				onSuccess: () => {
					onSuccess();
					return utils.library.schema.list.invalidate();
				},
				onError: (e) => onError(e.message),
			});
		},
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
