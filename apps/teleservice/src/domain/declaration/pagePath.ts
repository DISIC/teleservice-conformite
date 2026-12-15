import type { Declaration } from "~/payload/payload-types";

export type DeclarationPage = "details" | "preview" | "publish";

export type DeclarationRef = Pick<Declaration, "id" | "hash">;

export function declarationPagePath(
	declaration: DeclarationRef,
	page: DeclarationPage,
): string {
	const hash = declaration.hash || declaration.id;
	switch (page) {
		case "details":
			return `/dashboard/declarations/${declaration.id}`;
		case "preview":
			return `/dashboard/declarations/${hash}/preview`;
		case "publish":
			return `/declarations/${hash}/publish`;
	}
}
