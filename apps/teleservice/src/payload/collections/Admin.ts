import type { CollectionConfig } from "payload";

export const Admins: CollectionConfig = {
	auth: {
		cookies: {
			secure: process.env.NODE_ENV === "production",
			sameSite: "Lax",
		},
	},
	slug: "admins",
	admin: {
		group: "Authentification",
	},
	labels: {
		singular: {
			fr: "Administrateur",
		},
		plural: {
			fr: "Administrateurs",
		},
	},
	fields: [],
};
