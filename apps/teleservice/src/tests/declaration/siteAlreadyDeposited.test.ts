import { describe, expect, it } from "vitest";
import { siteKey } from "~/domain/declaration/siteUrl";
import { isSiteAlreadyDeposited } from "~/server/api/routers/declaration/service";
import { fakePayload } from "../payload.fake";
import {
	completeDeclaration,
	depositedDeclaration,
} from "./declaration.fixture";

describe("siteKey", () => {
	it("ignores protocol, www, case and a trailing slash", () => {
		expect(siteKey("https://www.Example.fr/")).toBe("example.fr");
		expect(siteKey("http://example.fr")).toBe("example.fr");
		expect(siteKey("https://example.fr/Demarches/")).toBe(
			"example.fr/demarches",
		);
	});

	it("is null for an invalid URL", () => {
		expect(siteKey("pas une url")).toBeNull();
	});
});

describe("isSiteAlreadyDeposited", () => {
	const draft = completeDeclaration({ id: 2, url: "" });

	it("finds a deposited website declaration for the same site", async () => {
		const { payload } = fakePayload({
			declarations: [
				depositedDeclaration({ id: 1, url: "https://www.example.fr" }),
				draft,
			],
		});

		expect(
			await isSiteAlreadyDeposited(payload, draft, "https://example.fr/"),
		).toBe(true);
	});

	it("ignores drafts, other sites, other kinds and the declaration itself", async () => {
		const { payload } = fakePayload({
			declarations: [
				completeDeclaration({ id: 1, url: "https://www.example.fr" }),
				depositedDeclaration({ id: 3, url: "https://www.example.fr/autre" }),
				depositedDeclaration({
					id: 4,
					app_kind: "other",
					url: "https://www.example.fr",
				}),
				depositedDeclaration({ id: 2, url: "https://www.example.fr" }),
			],
		});

		expect(
			await isSiteAlreadyDeposited(payload, draft, "https://www.example.fr"),
		).toBe(false);
	});

	it("is false for an invalid URL", async () => {
		const { payload } = fakePayload({ declarations: [draft] });
		expect(await isSiteAlreadyDeposited(payload, draft, "pas une url")).toBe(
			false,
		);
	});
});
