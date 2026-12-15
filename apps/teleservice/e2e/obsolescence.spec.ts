import { declarationPagePath } from "~/domain/declaration/pagePath";
import {
	deadlineOf,
	expectPreview,
	obsolescenceNotice,
	openListRow,
	depositFromPreview,
	sectionHeading,
} from "./support/declarationPage";
import { expect, test } from "./support/fixtures";

test("Obsolescence: list, header, interstitial, notice, public page and renewal", async ({
	page,
	seed,
	a11y,
}) => {
	const [expiring, obsolete] = await Promise.all([
		seed.declaration("bientot-obsolete", "Bientôt obsolète"),
		seed.declaration("obsolete", "Obsolète"),
	]);

	// Bientôt obsolète keeps Déposée and adds the deadline; Obsolète replaces the badge.
	const expiringRow = await openListRow(page, expiring.name);
	await expect(expiringRow).toContainText("Déposée");
	await expect(expiringRow).toContainText(
		`Obsolète le ${deadlineOf(expiring)}`,
	);
	const obsoleteRow = await openListRow(page, obsolete.name);
	await expect(obsoleteRow).toContainText(`Depuis le ${deadlineOf(obsolete)}`);
	await expect(obsoleteRow).not.toContainText("Déposée");
	await a11y.check("list with obsolescence rows");

	// An unchanged Obsolète row opens on the interstitial; updating reveals the editor.
	await page.goto(declarationPagePath(obsolete, "details"));
	await expect(
		page.getByRole("heading", { level: 2, name: /est obsolète\.$/ }),
	).toBeVisible();
	await a11y.check("obsolescence interstitial");
	await page
		.getByRole("button", { name: "Mettre à jour ma déclaration" })
		.click();
	await expect(obsolescenceNotice(page, "obsolete")).toBeVisible();
	await expect(
		page.getByText(`Obsolète depuis le ${deadlineOf(obsolete)}`),
	).toBeVisible();
	await expect(
		page.getByRole("button", { name: "Prévisualiser", exact: true }),
	).toBeVisible();
	await a11y.check("details page with the obsolete notice");

	await page.goto(declarationPagePath(expiring, "details"));
	await page
		.getByRole("button", { name: "Mettre à jour ma déclaration" })
		.click();
	await expect(obsolescenceNotice(page, "expiring")).toBeVisible();
	await expect(
		page.getByText(`Obsolète le ${deadlineOf(expiring)}`),
	).toBeVisible();
	await page
		.getByRole("button", { name: "Prévisualiser", exact: true })
		.click();
	await expectPreview(page);

	// Citizens see the obsolete notice and a Non conforme badge; the content itself is untouched.
	await page.goto(declarationPagePath(obsolete, "publish"));
	await expect(page.getByText("Cette déclaration est obsolète.")).toBeVisible();
	await expect(
		page.getByText("Non conforme", { exact: true }).first(),
	).toBeVisible();
	await a11y.check("public page of an Obsolète declaration");

	// Redepositing an unchanged Obsolète row renews it for another three years.
	await page.goto(declarationPagePath(obsolete, "details"));
	await page
		.getByRole("button", { name: "Mettre à jour ma déclaration" })
		.click();
	await page
		.getByRole("button", { name: "Prévisualiser", exact: true })
		.click();
	await expectPreview(page);
	await depositFromPreview(page);

	await page.goto(declarationPagePath(obsolete, "details"));
	await expect(sectionHeading(page, "infos")).toBeVisible();
	await expect(obsolescenceNotice(page, "obsolete")).toHaveCount(0);

	await page.goto(declarationPagePath(obsolete, "publish"));
	await expect(
		page.getByRole("heading", { level: 1, name: obsolete.name }),
	).toBeVisible();
	await expect(page.getByText("Cette déclaration est obsolète.")).toHaveCount(
		0,
	);
});
