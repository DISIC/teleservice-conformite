import { createModal } from "@codegouvfr/react-dsfr/Modal";
import { useIsModalOpen } from "@codegouvfr/react-dsfr/Modal/useIsModalOpen";
import { type Ref, useId, useImperativeHandle, useState } from "react";
import { api } from "~/lib/api";

export type RemoveAccessRightModalParams = {
	accessRightId: number;
	displayName: string;
};

export type RemoveAccessRightModalActions = {
	open: (params: RemoveAccessRightModalParams) => void;
};

interface RemoveAccessRightModalProps {
	declarationId: number;
	ref: Ref<RemoveAccessRightModalActions>;
}

export function RemoveAccessRightModal({
	declarationId,
	ref,
}: RemoveAccessRightModalProps) {
	const id = useId();

	const [modal] = useState(() =>
		createModal({
			id: `removeAccessRightModal-${id}`,
			isOpenedByDefault: false,
		}),
	);

	const [openState, setOpenState] = useState<
		RemoveAccessRightModalParams | undefined
	>(undefined);

	const apiUtils = api.useUtils();
	const { mutateAsync: removeAccessRight } = api.accessRight.delete.useMutation(
		{
			onSuccess: () =>
				apiUtils.accessRight.getByDeclarationId.invalidate({
					declarationId,
				}),
		},
	);

	useImperativeHandle(
		ref,
		() => ({
			open: (params) => {
				setOpenState(params);
				modal.open();
			},
		}),
		[modal],
	);

	useIsModalOpen(modal, {
		onConceal: () => {
			setOpenState(undefined);
		},
	});

	return (
		<modal.Component
			title="Confirmer la suppression"
			buttons={[
				{
					children: "Annuler",
					type: "button",
					onClick: modal.close,
				},
				{
					children: "Confirmer",
					onClick: () => {
						if (openState) removeAccessRight(openState.accessRightId);
					},
					type: "button",
					doClosesModal: true,
				},
			]}
		>
			<p>
				Êtes-vous sûr de vouloir retirer l'accès à{" "}
				<strong>{openState?.displayName}</strong> ?
			</p>
		</modal.Component>
	);
}
