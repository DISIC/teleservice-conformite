import type { Ref } from "react";
import { type ModalActions, useModal } from "~/hooks/useModal";
import { api } from "~/lib/api";
import { logMutationError } from "~/components/declaration/logMutationError";

export type RevertModalActions = ModalActions;

interface RevertModalProps {
	declarationId: number;
	ref: Ref<RevertModalActions>;
	/** Called after a successful revert — re-runs the page's SSR fetch. */
	onReverted: () => void;
}

/**
 * Confirmation gate for "Annuler les modifications". Owns the
 * `revertToDeposited` mutation, which transactionally restores every Section
 * from `depositedContent` — so the modal warns the changes are permanently
 * lost before firing it.
 */
export function RevertModal({
	declarationId,
	ref,
	onReverted,
}: RevertModalProps) {
	const { modal } = useModal({ ref });

	const { mutate: revertToDeposited, isPending } =
		api.declaration.revertToDeposited.useMutation({
			onSuccess: () => {
				modal.close();
				onReverted();
			},
			onError: logMutationError("reverting declaration", declarationId),
		});

	return (
		<modal.Component
			title="Annuler les modifications"
			buttons={[
				{
					children: "Conserver les modifications",
					type: "button",
					disabled: isPending,
				},
				{
					children: "Annuler les modifications",
					priority: "primary",
					type: "button",
					doClosesModal: false,
					disabled: isPending,
					onClick: () => {
						revertToDeposited({ declarationId });
					},
				},
			]}
		>
			<p>
				Cette action restaurera la déclaration telle qu'elle était lors de son
				dernier dépôt.{" "}
				<strong>
					Toutes les modifications réalisées depuis seront définitivement
					perdues.
				</strong>
			</p>
		</modal.Component>
	);
}
