import type { CollectionConfig } from "payload";

export const Users: CollectionConfig = {
	slug: "users",
	admin: {
		group: "Authentification",
		useAsTitle: "email",
	},
	defaultPopulate: { name: true, email: true },
	labels: {
		singular: {
			fr: "Utilisateur",
		},
		plural: {
			fr: "Utilisateurs",
		},
	},
	fields: [
		{
			name: "name",
			label: { fr: "Nom" },
			type: "text",
			required: true,
		},
		{
			name: "email",
			type: "email",
			required: true,
			unique: true,
		},
		{
			name: "emailVerified",
			type: "checkbox",
			defaultValue: false,
		},
		{
			name: "accessRights",
			label: { fr: "Droits d'accès" },
			type: "join",
			collection: "access-rights",
			on: "user",
			hasMany: true,
		},
		{
			name: "image",
			type: "text",
			admin: {
				hidden: true,
			},
		},
		{
			name: "siret",
			type: "number",
			admin: {
				hidden: true,
			},
		},
		{
			name: "entity",
			type: "relationship",
			relationTo: "entities",
			admin: {
				position: "sidebar",
			},
		},
	],
};
