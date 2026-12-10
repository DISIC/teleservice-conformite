// A deposited site refuses any new Declaration for it: each row gets a site of its own.
export const siteUrlOf = (name: string): string =>
	`https://www.example.fr/${name
		.normalize("NFD")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "")}`;
