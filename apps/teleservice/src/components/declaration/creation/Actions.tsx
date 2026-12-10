import { Button } from "@codegouvfr/react-dsfr/Button";
import { tss } from "tss-react";

export function Actions({
	disabled,
	onBack,
}: {
	disabled?: boolean;
	onBack?: () => void;
}) {
	const { classes, cx } = useStyles();

	return (
		<div className={cx(classes.container, onBack && classes.withBack)}>
			{onBack && (
				<Button
					type="button"
					priority="secondary"
					iconId="fr-icon-arrow-left-line"
					onClick={onBack}
				>
					Précédent
				</Button>
			)}
			<Button type="submit" disabled={disabled}>
				Continuer
			</Button>
		</div>
	);
}

const useStyles = tss.withName({ Actions }).create({
	container: {
		display: "flex",
		justifyContent: "flex-end",
	},
	withBack: {
		justifyContent: "space-between",
	},
});
