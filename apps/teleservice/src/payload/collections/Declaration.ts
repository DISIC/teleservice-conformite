import type { CollectionConfig } from "payload";

import {
	assignDeclarationSlug,
	keepDeclarationSlug,
} from "../../server/api/utils/declaration-slug";
import { auditGroup } from "../fields/audit";
import { contactGroup } from "../fields/contact";
import { schemaGroup } from "../fields/schema";
import {
	appKindOptions,
	declarationStatusOptions,
	kindOptions,
	mobilePlatformOptions,
	sourceOptions,
} from "../selectOptions";

export const Declarations: CollectionConfig = {
	slug: "declarations",
	versions: true,
	trash: true,
	admin: {
		useAsTitle: "name",
	},
	hooks: {
		beforeChange: [keepDeclarationSlug],
		afterChange: [assignDeclarationSlug],
	},
	labels: {
		singular: {
			fr: "Déclaration",
		},
		plural: {
			fr: "Déclarations",
		},
	},
	fields: [
		{
			name: "name",
			type: "text",
			label: { fr: "Nom de la déclaration" },
		},
		{
			name: "slug",
			type: "text",
			label: { fr: "Identifiant public" },
			unique: true,
			index: true,
			access: { update: () => false },
			hooks: { beforeDuplicate: [() => null] },
			admin: {
				position: "sidebar",
				readOnly: true,
			},
		},
		{
			name: "status",
			type: "select",
			label: { fr: "Statut" },
			defaultValue: "undeposited",
			options: [...declarationStatusOptions],
		},
		{
			name: "deposited_at",
			type: "date",
			label: { fr: "Date du dernier dépôt" },
			admin: {
				position: "sidebar",
				date: {
					pickerAppearance: "dayOnly",
				},
			},
		},
		{
			name: "first_published_at",
			type: "date",
			label: { fr: "Date de publication initiale" },
			admin: {
				position: "sidebar",
				date: {
					pickerAppearance: "dayOnly",
				},
			},
		},
		{
			name: "link_verified_at",
			type: "date",
			label: { fr: "Date de vérification du lien" },
			admin: {
				position: "sidebar",
				readOnly: true,
				date: {
					pickerAppearance: "dayOnly",
				},
			},
		},
		{
			name: "created_by",
			type: "relationship",
			relationTo: "users",
			label: { fr: "Créé par" },
			admin: {
				position: "sidebar",
			},
			required: true,
		},
		{
			name: "entity",
			type: "relationship",
			relationTo: "entities",
			label: { fr: "Administration" },
			required: true,
		},
		{
			name: "app_kind",
			type: "select",
			label: { fr: "Type de produit numérique" },
			options: appKindOptions.map(({ label, value }) => ({ label, value })),
		},
		{
			name: "mobile_platform",
			type: "select",
			label: { fr: "Plateforme mobile" },
			options: [...mobilePlatformOptions],
			admin: {
				condition: (data) => data?.app_kind === "mobile_app",
			},
		},
		{
			name: "url",
			type: "text",
			label: { fr: "URL du service numérique" },
		},
		{
			name: "domain",
			type: "select",
			label: { fr: "Secteur d'activité du service" },
			options: [...kindOptions],
		},
		{
			name: "depositedContent",
			type: "text",
			label: { fr: "Contenu déposé" },
			required: false,
		},
		auditGroup,
		schemaGroup,
		contactGroup,
		{
			name: "fromSource",
			type: "select",
			label: { fr: "Provenance de la déclaration" },
			options: [...sourceOptions],
			required: true,
			admin: {
				position: "sidebar",
			},
		},
		{
			name: "accessRights",
			label: { fr: "Droits d'accès" },
			type: "join",
			collection: "access-rights",
			on: "declaration",
			hasMany: true,
			admin: {
				position: "sidebar",
			},
		},
	],
};
