import { declarationPagePath } from "~/domain/declaration/pagePath";
import type { DeclarationState } from "~/domain/declaration/state";
import { stateNotice } from "./support/declarationPage";
import { expect, test } from "./support/fixtures";
import type { SeedState } from "./support/seed";

type Expected = { badge: string | null; revert: boolean; deposit: boolean };

/** Every seeded state and the notice it must show; `null` is the clean Déposée row. */
const MATRIX: [SeedState, DeclarationState | null, Expected | null][] = [
	[
		"brouillon-incomplete",
		"incomplete",
		{ badge: "À compléter", revert: false, deposit: true },
	],
	[
		"to-verify",
		"to-verify",
		{ badge: "À vérifier", revert: false, deposit: true },
	],
	["brouillon-ready", "ready", { badge: null, revert: false, deposit: true }],
	["deposee", null, null],
	[
		"modifiee",
		"deposited-modified",
		{ badge: "Modifié", revert: true, deposit: true },
	],
	[
		"deposited-incomplete",
		"deposited-incomplete",
		{ badge: "À compléter", revert: true, deposit: false },
	],
];

const STATES = MATRIX.flatMap(([, state]) => (state ? [state] : []));

test("Declaration state matrix: each state shows its notice, badge and actions", async ({
	page,
	seed,
	a11y,
}) => {
	const rows = await Promise.all(
		MATRIX.map(([seedState]) => seed.declaration(seedState, seedState)),
	);

	for (const [index, [seedState, state, expected]] of MATRIX.entries()) {
		await page.goto(declarationPagePath(rows[index]!, "details"));
		await expect(
			page.getByRole("heading", { level: 1, name: rows[index]!.name }),
		).toBeVisible();

		if (state === null || expected === null) {
			for (const other of STATES)
				await expect(stateNotice(page, other), seedState).toHaveCount(0);
			continue;
		}

		await expect(stateNotice(page, state), seedState).toBeVisible();
		if (expected.badge)
			await expect(
				page.getByText(expected.badge, { exact: true }).first(),
				seedState,
			).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Annuler les modifications" }),
			seedState,
		).toHaveCount(expected.revert ? 1 : 0);
		await expect(
			page.getByRole("button", { name: "Prévisualiser", exact: true }),
			seedState,
		).toHaveCount(expected.deposit ? 1 : 0);
		await a11y.check(`details page in state ${state}`);
	}
});
