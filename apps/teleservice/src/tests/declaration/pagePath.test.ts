import { describe, expect, it } from "vitest";
import { declarationPagePath } from "~/domain/declaration/pagePath";

describe("declarationPagePath", () => {
	it("addresses the details page by id, the preview and public pages by hash", () => {
		const declaration = { id: 7, hash: "ab12cd34ef56ab78" };
		expect(declarationPagePath(declaration, "details")).toBe(
			"/dashboard/declarations/7",
		);
		expect(declarationPagePath(declaration, "publish")).toBe(
			"/declarations/ab12cd34ef56ab78/publish",
		);
		expect(declarationPagePath(declaration, "preview")).toBe(
			"/dashboard/declarations/ab12cd34ef56ab78/preview",
		);
	});

	it("falls back to the id for a row without a hash", () => {
		expect(declarationPagePath({ id: 7, hash: null }, "publish")).toBe(
			"/declarations/7/publish",
		);
	});
});
