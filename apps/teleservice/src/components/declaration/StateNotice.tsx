import { fr } from "@codegouvfr/react-dsfr";
import { Alert } from "@codegouvfr/react-dsfr/Alert";
import { Badge } from "@codegouvfr/react-dsfr/Badge";
import { Button } from "@codegouvfr/react-dsfr/Button";
import { useMemo, useRef, useState } from "react";
import { tss } from "tss-react";
import {
	RevertModal,
	type RevertModalActions,
} from "~/components/modal/RevertModal";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";
import {
	getDeclarationState,
	STATE_PRESENTATION,
} from "~/domain/declaration/state";
import {
	getObsolescence,
	OBSOLESCENCE_PRESENTATION,
} from "~/domain/declaration/obsolescence";
import { logMutationError } from "~/components/declaration/logMutationError";
import { useDepositAttempt } from "~/components/declaration/sections/hooks/useDepositAttempt";
import { api } from "~/lib/api";
import { useShowToComplete } from "~/components/declaration/ToCompleteGuidance";

type StateNoticeProps = {
	declaration: PopulatedDeclaration;
	/** Arms the page-level error summary when a sequential deposit surfaces errors. */
	onDepositAttempt: () => void;
	/** Re-fetch the page after a successful revert (re-runs SSR). */
	onReverted: () => void;
	/** The server deposited the declaration at `depositedAt`. */
	onDeposited: (depositedAt: Date) => void;
};

/**
 * Top-of-page status notice telling the declarant what to do next, plus its
 * action CTAs. A clean deposited declaration shows the obsolescence notice
 * when one applies, nothing otherwise.
 */
export function StateNotice({
	declaration,
	onDepositAttempt,
	onReverted,
	onDeposited,
}: StateNoticeProps) {
	// `getDeclarationState` runs the full declaration validation; memoize so it
	// re-derives only when the declaration changes, not on every render.
	const derivedState = useMemo(
		() => getDeclarationState(declaration),
		[declaration],
	);
	const showToComplete = useShowToComplete();
	const state =
		derivedState === "incomplete" && !showToComplete ? null : derivedState;
	const { attemptDeposit, checkDeposit } = useDepositAttempt({
		declaration,
		onDepositAttempt,
	});
	const [depositFailed, setDepositFailed] = useState(false);
	const { mutate: deposit, isPending: isDepositing } =
		api.declaration.deposit.useMutation({
			onSuccess: ({ data }) =>
				onDeposited(
					data.deposited_at ? new Date(data.deposited_at) : new Date(),
				),
			onError: (error) => {
				logMutationError("depositing declaration", declaration.id)(error);
				setDepositFailed(true);
			},
		});
	const revertActions = useRef<RevertModalActions>(null);
	const { classes } = useStyles();
	const [now] = useState(() => new Date());

	// The Declaration state names the blocking action, so it wins over obsolescence.
	const obsolescence = getObsolescence(declaration, now);
	const presentation = state
		? STATE_PRESENTATION[state]
		: obsolescence === "valid"
			? null
			: OBSOLESCENCE_PRESENTATION[obsolescence];
	if (!presentation) return null;

	const { bgColor, badge, heading, body, actions } = presentation;
	// Both CTAs run the full declaration validation gate in every state — there is no fast path.
	const onPreview = () => attemptDeposit();
	const onDeposit = () => {
		setDepositFailed(false);
		if (checkDeposit()) deposit({ declarationId: declaration.id });
	};

	return (
		<>
			<div
				className={classes.card}
				style={{ backgroundColor: bgColor }}
				aria-live="polite"
			>
				<div className={classes.content}>
					{badge && (
						<Badge
							as="span"
							noIcon
							small
							className={classes.badge}
							style={{ color: badge.color, backgroundColor: badge.bgColor }}
						>
							{badge.label}
						</Badge>
					)}
					<p className={fr.cx("fr-h6", "fr-mb-0")}>{heading}</p>
					<p className={classes.body}>{body}</p>
					{actions.includes("revert") && (
						<Button
							className={classes.revert}
							priority="secondary"
							size="small"
							onClick={() => revertActions.current?.open()}
							iconId="fr-icon-arrow-go-back-fill"
							iconPosition="left"
						>
							Annuler les modifications
						</Button>
					)}
				</div>
				{actions.includes("deposit") && (
					<div className={classes.actions}>
						<Button
							priority="secondary"
							iconId="fr-icon-eye-line"
							iconPosition="left"
							onClick={onPreview}
						>
							Prévisualiser
						</Button>
						<Button
							priority="primary"
							iconId="fr-icon-upload-fill"
							iconPosition="left"
							onClick={onDeposit}
							disabled={isDepositing}
						>
							Déposer la déclaration
						</Button>
					</div>
				)}
			</div>
			{depositFailed && (
				<Alert
					className={fr.cx("fr-mb-6v")}
					severity="error"
					title="Dépôt impossible"
					description="Une erreur est survenue lors du dépôt. Veuillez réessayer."
				/>
			)}
			<RevertModal
				declarationId={declaration.id}
				ref={revertActions}
				onReverted={onReverted}
			/>
		</>
	);
}

const useStyles = tss.withName({ StateNotice }).create({
	card: {
		display: "flex",
		alignItems: "center",
		gap: fr.spacing("6v"),
		padding: fr.spacing("6v"),
		marginBottom: fr.spacing("6v"),
		[fr.breakpoints.down("md")]: {
			flexDirection: "column",
			alignItems: "flex-start",
		},
	},
	content: {
		display: "flex",
		flexDirection: "column",
		alignItems: "flex-start",
		gap: fr.spacing("1v"),
		flex: 1,
		minWidth: 0,
	},
	badge: {
		marginBottom: fr.spacing("1v"),
	},
	body: {
		margin: 0,
	},
	revert: {
		marginTop: fr.spacing("2v"),
	},
	actions: {
		display: "flex",
		gap: fr.spacing("3v"),
		flexShrink: 0,
		[fr.breakpoints.down("md")]: {
			flexWrap: "wrap",
		},
	},
});
