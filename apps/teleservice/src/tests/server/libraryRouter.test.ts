import { describe, expect, it } from "vitest";
import { libraryRouter } from "~/server/api/routers/library";
import { createTRPCCallerFactory } from "~/server/api/trpc";
import { fakePayload } from "../payload.fake";

const OWNER = 1;
const SHARED_ID = 7;

function callerWith() {
	const contact = { id: SHARED_ID, user: OWNER, name: "Référent DITSP" };
	const schema = { id: SHARED_ID + 1, user: OWNER, name: "Schéma 2026" };
	const fake = fakePayload({
		users: [{ id: OWNER }],
		contacts: [contact],
		schemas: [schema],
	});
	const caller = createTRPCCallerFactory(libraryRouter)({
		payload: fake.payload,
		session: { user: { id: String(OWNER) } },
	} as never);
	return { caller, read: fake.read };
}

describe("library router: each kind acts on its own Library only", () => {
	it("lists only the items of its kind", async () => {
		const { caller } = callerWith();

		expect((await caller.contact.list()).map((item) => item.id)).toEqual([
			SHARED_ID,
		]);
		expect((await caller.schema.list()).map((item) => item.id)).toEqual([
			SHARED_ID + 1,
		]);
	});

	it("never deletes an item of the other kind with the same id", async () => {
		const { caller, read } = callerWith();

		await expect(caller.schema.delete({ id: SHARED_ID })).rejects.toMatchObject(
			{
				code: "NOT_FOUND",
			},
		);
		expect(read("contacts", SHARED_ID)).toBeDefined();

		await caller.contact.delete({ id: SHARED_ID });
		expect(read("contacts", SHARED_ID)).toBeUndefined();
	});
});
