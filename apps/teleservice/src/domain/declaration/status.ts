import type { Declaration } from "~/payload/payload-types";
import {
	type DepositedDeclaration,
	extractDeclarationContentToDeposit,
	parseDepositedDeclaration,
} from "~/domain/declaration/deposited/snapshot";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";

/** Brouillon until the first deposit, Déposée once deposited, Publiée once the service's link to its public page is verified. */
export type Status = "draft" | "deposited" | "published";

/**
 * How the declaration details page presents its Sections for editing. Derived
 * from {@link Status} but a distinct concept — it describes interaction, not lifecycle.
 */
export type EditingMode = "sequential" | "standalone";

/** `sequential` for a never-deposited Brouillon, `standalone` afterwards. */
export function getEditingMode(status: Status): EditingMode {
	return status === "draft" ? "sequential" : "standalone";
}

export function getDeclarationStatus(
	declaration: Pick<Declaration, "depositedContent" | "link_verified_at">,
): Status {
	if (!declaration.depositedContent) return "draft";
	return declaration.link_verified_at ? "published" : "deposited";
}

/** The last deposited snapshot next to what depositing now would produce; `null` for a draft, `"unreadable"` for a broken snapshot. */
export function compareWithDeposit(
	declaration: PopulatedDeclaration,
):
	| { deposited: DepositedDeclaration; current: DepositedDeclaration }
	| "unreadable"
	| null {
	if (!declaration.depositedContent) return null;
	const deposited = parseDepositedDeclaration(declaration.depositedContent);
	if (!deposited) return "unreadable";
	// The deposit date is set by depositing itself, so it is never a content change.
	const current = extractDeclarationContentToDeposit(declaration, {
		depositedAt: new Date(deposited.depositedAt),
	});
	return { deposited, current };
}

/** Returns `false` when no snapshot exists — a draft has nothing to differ from. */
export function hasContentChangedSinceDeposit(
	declaration: PopulatedDeclaration,
): boolean {
	const comparison = compareWithDeposit(declaration);
	if (comparison === null) return false;
	// An unreadable snapshot can only be repaired by redepositing.
	if (comparison === "unreadable") return true;
	return (
		JSON.stringify(comparison.current) !== JSON.stringify(comparison.deposited)
	);
}

// Deposited: Modifiée when the row drifts from its snapshot, clean again when restored. Brouillon: unchanged.
export function statusAfterEdit(
	declaration: PopulatedDeclaration,
): "deposited" | "undeposited" {
	if (!declaration.depositedContent) return declaration.status ?? "undeposited";
	return hasContentChangedSinceDeposit(declaration)
		? "undeposited"
		: "deposited";
}
