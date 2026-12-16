import { fr } from "@codegouvfr/react-dsfr";
import type {
	FrIconClassName,
	RiIconClassName,
} from "@codegouvfr/react-dsfr/fr/generatedFromCss/classNames";
import { type ReactNode, type Ref, useRef } from "react";
import { tss } from "tss-react";
import { type ModalActions, useModal } from "~/hooks/useModal";

export type ConfirmationModalParams = {
	title: string;
	description: ReactNode;
	cancelLabel?: string;
	confirmLabel?: string;
	confirmIconId?: FrIconClassName | RiIconClassName;
	confirmColor?: string;
	confirmBackgroundColor?: string;
	onConfirm: () => void;
};

export type ConfirmationModalActions = ModalActions<ConfirmationModalParams>;

interface ConfirmationModalProps {
	ref: Ref<ConfirmationModalActions>;
}

// The dialog fades out over the DSFR transition, so anything that repaints the page
// behind it waits for that duration, read from the dialog itself.
function runAfterFadeOut(modalId: string, run: () => void) {
	const dialog = document.getElementById(modalId);
	const durations = (
		dialog ? getComputedStyle(dialog).transitionDuration : ""
	).split(",");

	window.setTimeout(
		run,
		Math.max(
			0,
			...durations.map((duration) => Number.parseFloat(duration) * 1000 || 0),
		),
	);
}

export function ConfirmationModal({ ref }: ConfirmationModalProps) {
	const { classes } = useStyles();
	const pendingConfirmRef = useRef<(() => void) | null>(null);

	const { modal, params } = useModal({
		ref,
		onClose: () => {
			const pendingConfirm = pendingConfirmRef.current;
			pendingConfirmRef.current = null;
			// The confirmed action only runs once the dialog has faded out, so the page
			// behind it never updates while the dialog is still visible.
			if (pendingConfirm) runAfterFadeOut(modal.id, pendingConfirm);
		},
	});

	return (
		<modal.Component
			// The dialog stays mounted before its first open, so its heading always carries a label.
			title={params?.title ?? "Confirmation"}
			size="large"
			className={classes.modal}
			buttons={[
				{
					doClosesModal: true,
					priority: "secondary",
					type: "button",
					iconId: "fr-icon-arrow-go-back-line",
					children: params?.cancelLabel ?? "Annuler",
				},
				{
					doClosesModal: true,
					priority: "primary",
					type: "button",
					children: params?.confirmLabel ?? "Confirmer",
					iconId: params?.confirmIconId ?? "fr-icon-check-line",
					onClick: () => {
						pendingConfirmRef.current = params?.onConfirm ?? null;
					},
					nativeButtonProps: {
						style: {
							color: params?.confirmColor,
							backgroundColor: params?.confirmBackgroundColor,
						},
					},
				},
			]}
		>
			{params?.description}
		</modal.Component>
	);
}

const useStyles = tss.withName({ ConfirmationModal }).create({
	modal: {
		"& .fr-modal__header": {
			padding: fr.spacing("4v"),
		},
		"& .fr-modal__footer": {
			marginTop: fr.spacing("4v"),
		},
		"& .fr-modal__footer .fr-btns-group": {
			justifyContent: "space-between",
		},
		"& .fr-modal__content": {
			marginBottom: fr.spacing("8v"),
		},
	},
});
