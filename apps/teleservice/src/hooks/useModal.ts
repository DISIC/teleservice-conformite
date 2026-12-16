import { createModal } from "@codegouvfr/react-dsfr/Modal";
import { useIsModalOpen } from "@codegouvfr/react-dsfr/Modal/useIsModalOpen";
import { type Ref, useId, useImperativeHandle, useState } from "react";
import { useModalEscape } from "./useModalEscape";
import { useModalFooterScrollPadding } from "./useModalFooterScrollPadding";
import { useModalReturnFocus } from "./useModalReturnFocus";

export type ModalActions<Params = undefined> = {
	open: (
		...params: undefined extends Params ? [params?: Params] : [params: Params]
	) => void;
};

interface UseModalOptions<Params> {
	ref: Ref<ModalActions<Params>>;
	onOpen?: (params: Params) => void;
	onClose?: () => void;
}

// Params outlive the close so a fading dialog keeps its content; the next open replaces them.
export function useModal<Params = undefined>({
	ref,
	onOpen,
	onClose,
}: UseModalOptions<Params>) {
	const id = useId();
	const [modal] = useState(() =>
		createModal({ id: `modal-${id}`, isOpenedByDefault: false }),
	);
	const [params, setParams] = useState<Params>();

	useModalEscape(modal);
	useModalFooterScrollPadding(modal);
	const openWithReturnFocus = useModalReturnFocus(modal);

	useImperativeHandle(ref, () => ({
		open: (...[next]) => {
			setParams(next);
			onOpen?.(next as Params);
			openWithReturnFocus();
		},
	}));

	useIsModalOpen(modal, { onConceal: onClose });

	return { modal, params };
}
