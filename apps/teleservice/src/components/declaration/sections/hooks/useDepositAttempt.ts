import { useRouter } from "next/router";
import { useCallback } from "react";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";
import { declarationPagePath } from "~/domain/declaration/pagePath";
import { sectionHref } from "~/domain/declaration/sections";
import { validateDeclaration } from "~/domain/declaration/validate";
import { usePendingSourceModes } from "../PendingSourceModes";

type UseDepositAttemptArgs = {
	declaration: PopulatedDeclaration;
	/** Arms the page-level error summary when a sequential deposit surfaces errors. */
	onDepositAttempt?: () => void;
};

/**
 * Shared deposit gate used by the terminal Contact footer CTA and the
 * top-of-page StateNotice CTAs. `checkDeposit` arms the error summary, validates
 * the whole declaration and routes to the first errored Section when one fails;
 * `attemptDeposit` then opens the preview.
 * The first errored field takes the focus; the error summary announces the rest.
 */
export function useDepositAttempt({
	declaration,
	onDepositAttempt,
}: UseDepositAttemptArgs) {
	const router = useRouter();
	const { pending } = usePendingSourceModes();

	const goToPreview = useCallback(() => {
		router.push(declarationPagePath(declaration, "preview"));
	}, [router, declaration.id]);

	// Arms the error summary and moves to the first errored field; true when nothing blocks the deposit.
	const checkDeposit = useCallback(
		(override?: Partial<PopulatedDeclaration>) => {
			onDepositAttempt?.();
			const [firstError] = validateDeclaration(
				{ ...declaration, ...override },
				pending,
			);
			if (!firstError) return true;
			router.push(
				sectionHref(declaration.id, firstError.section, firstError.field),
				undefined,
				{ shallow: true, scroll: false },
			);
			return false;
		},
		[declaration, pending, onDepositAttempt, router],
	);

	const attemptDeposit = useCallback(
		(override?: Partial<PopulatedDeclaration>) => {
			if (checkDeposit(override)) goToPreview();
		},
		[checkDeposit, goToPreview],
	);

	return { attemptDeposit, checkDeposit };
}
