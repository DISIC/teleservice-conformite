import { describe, expect, it } from "vitest";
import { declarationSlug } from "~/server/api/utils/declaration-slug";

describe("declarationSlug", () => {
	it("is a stable 16-character hex hash of id and name", () => {
		const slug = declarationSlug(2, "Service public.fr");
		expect(slug).toMatch(/^[0-9a-f]{16}$/);
		expect(declarationSlug(2, "Service public.fr")).toBe(slug);
	});

	it("matches the SQL backfill of existing rows", () => {
		expect(declarationSlug(2, "Service public.fr")).toBe("1bf8e65f6fa70dce");
	});

	it("differs by id even for the same name", () => {
		expect(declarationSlug(1, "Site")).not.toBe(declarationSlug(2, "Site"));
	});
});
