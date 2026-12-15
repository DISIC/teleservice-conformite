import { describe, expect, it } from "vitest";
import { declarationPagePath } from "~/domain/declaration/pagePath";

describe("declarationPagePath", () => {
	it("addresses the preview and public pages by slug", () => {
		const declaration = { id: 7, slug: "ab12cd34ef56ab78" };
		expect(declarationPagePath(declaration, "publish")).toBe(
			"/declarations/ab12cd34ef56ab78/publish",
		);
		expect(declarationPagePath(declaration, "preview")).toBe(
			"/dashboard/declarations/ab12cd34ef56ab78/preview",
		);
	});

	it("falls back to the id for a row without a slug", () => {
		expect(declarationPagePath({ id: 7, slug: null }, "publish")).toBe(
			"/declarations/7/publish",
		);
	});
});
