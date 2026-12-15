import { describe, expect, it } from "vitest";
import { listEntityDeclarationRows } from "~/server/api/routers/declaration/service";
import { fakePayload } from "../payload.fake";
import {
	completeDeclaration,
	depositedDeclaration,
} from "./declaration.fixture";

const ROW_KEYS = [
	"id",
	"name",
	"hash",
	"app_kind",
	"depositedContent",
	"deposited_at",
	"link_verified_at",
	"audit",
	"auditOutcome",
].sort();

const withPrivateData = <T extends object>(declaration: T, entity: number) =>
	({
		...declaration,
		entity: { id: entity, name: "DINUM" },
		created_by: { id: 3, name: "Agent", email: "agent@example.fr", siret: 1 },
		accessRights: {
			user: 3,
			status: "pending",
			tmpUserEmail: "invite@example.fr",
			inviteTokenHash: "token-digest",
		},
		publishedContent: '{"secret":true}',
	}) as never;

describe("listEntityDeclarationRows", () => {
	it("lists every declaration of the entity, drafts included, as bare rows", async () => {
		const { payload } = fakePayload({
			declarations: [
				withPrivateData(completeDeclaration({ id: 1 }), 1),
				withPrivateData(depositedDeclaration({ id: 2 }), 1),
				withPrivateData(completeDeclaration({ id: 3 }), 2),
			],
		});

		const rows = await listEntityDeclarationRows(payload, 1);

		expect(rows.map((row) => row.id)).toEqual([1, 2]);
		for (const row of rows) {
			expect(Object.keys(row).sort()).toEqual(ROW_KEYS);
			expect(Object.keys(row.audit ?? {}).sort()).toEqual(
				["hasBlockingElements", "isRealised", "rate", "rgaa_version"].sort(),
			);
		}
		expect(JSON.stringify(rows)).not.toMatch(
			/invite@example\.fr|token-digest|agent@example\.fr|secret/,
		);
	});

	it("keeps only the fact that a deposit exists, never its snapshot", async () => {
		const deposited = depositedDeclaration({ id: 2 });
		const { payload } = fakePayload({
			declarations: [
				withPrivateData(completeDeclaration({ id: 1 }), 1),
				withPrivateData(deposited, 1),
			],
		});

		const [draft, row] = await listEntityDeclarationRows(payload, 1);

		expect(draft?.depositedContent).toBeNull();
		expect(deposited.depositedContent).toBeTruthy();
		expect(row?.depositedContent).toBeTruthy();
		expect(row?.depositedContent).not.toBe(deposited.depositedContent);
		expect(draft?.auditOutcome).toBeNull();
		expect(row?.auditOutcome).toMatchObject({
			isRealised: expect.any(Boolean),
		});
	});
});
