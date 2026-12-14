import { describe, expect, it } from "vitest";
import { declarationHash } from "~/server/api/utils/declaration-hash";

describe("declarationHash", () => {
	it("is a stable 16-character hex hash of id and name", () => {
		const hash = declarationHash(2, "Service public.fr");
		expect(hash).toMatch(/^[0-9a-f]{16}$/);
		expect(declarationHash(2, "Service public.fr")).toBe(hash);
	});

	it("matches the SQL backfill of existing rows", () => {
		expect(declarationHash(2, "Service public.fr")).toBe("1bf8e65f6fa70dce");
	});

	it("differs by id even for the same name", () => {
		expect(declarationHash(1, "Site")).not.toBe(declarationHash(2, "Site"));
	});
});
