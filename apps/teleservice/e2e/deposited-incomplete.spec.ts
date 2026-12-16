import { declarationPagePath } from "~/domain/declaration/pagePath";
import { SECTION_TITLES } from "~/domain/declaration/sections";
import { stateNotice } from "./support/declarationPage";
import { expect, test } from "./support/fixtures";

test("deposited-incomplete: À compléter badge on the Section, deposit refused by the server", async ({
	page,
	seed,
	a11y,
}) => {
	const declaration = await seed.declaration("deposited-incomplete");
	await page.goto(declarationPagePath(declaration, "details"));

	await expect(stateNotice(page, "deposited-incomplete")).toBeVisible();
	await expect(
		page.getByRole("link", { name: SECTION_TITLES.contact }),
	).toContainText("À compléter");
	await a11y.check("details page with the deposited-incomplete notice");

	// The gate is enforced server-side: a direct deposit from the preview is refused.
	await page.goto(declarationPagePath(declaration, "preview"));
	await page.getByRole("button", { name: "Déposer la déclaration" }).click();
	await expect(page.getByText("Dépôt impossible")).toBeVisible();
	await a11y.check("preview with the refused deposit alert");
	await page.getByRole("link", { name: "Retournez à la déclaration" }).click();
	await expect(stateNotice(page, "deposited-incomplete")).toBeVisible();
});
