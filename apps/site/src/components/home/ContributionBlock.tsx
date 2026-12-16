"use client";

import { fr } from "@codegouvfr/react-dsfr";
import Button from "@codegouvfr/react-dsfr/Button";
import { tss } from "tss-react";
import Pictogram from "../rgaa/Pictogram";

const CONTACT_EMAIL = "rgaa@design.numerique.gouv.fr";
const PULL_REQUESTS_URL =
	"https://github.com/DISIC/accessibilite.numerique.gouv.fr/pulls";
// TODO: link the contribution guide once published
const CONTRIBUTION_GUIDE_URL = "#";

export default function ContributionBlock() {
	const { classes } = useStyles();

	return (
		<div className={classes.block}>
			<Pictogram id="ecosystem" fontSize="inherit" className={classes.picto} />
			<div className={classes.content}>
				<h2 className={classes.title}>Vos contributions sont les bienvenues</h2>
				<div className={classes.row}>
					<p className={classes.text}>
						Envoyez vos suggestions à{" "}
						<span className={classes.email}>{CONTACT_EMAIL}</span> ou proposez
						des{" "}
						<a
							href={PULL_REQUESTS_URL}
							target="_blank"
							rel="noopener noreferrer"
							title="pull requests - nouvelle fenêtre"
						>
							pull requests
						</a>{" "}
						sur le dépôt.
						<br />
						Toutes les propositions d’évolutions seront étudiées.
					</p>
					<Button
						priority="secondary"
						size="small"
						iconId="ri-external-link-line"
						iconPosition="right"
						linkProps={{
							href: CONTRIBUTION_GUIDE_URL,
							target: "_blank",
							rel: "noopener noreferrer",
							title: "Voir le guide de contribution - nouvelle fenêtre",
						}}
					>
						Voir le guide de contribution
					</Button>
				</div>
			</div>
		</div>
	);
}

const useStyles = tss.withName({ ContributionBlock }).create({
	block: {
		display: "flex",
		alignItems: "center",
		gap: fr.spacing("8v"),
		padding: fr.spacing("14v"),
		backgroundColor: fr.colors.decisions.background.alt.blueFrance.default,
		[fr.breakpoints.down("md")]: {
			flexDirection: "column",
			alignItems: "flex-start",
			padding: fr.spacing("6v"),
		},
	},
	picto: {
		flexShrink: 0,
		fontSize: "7.5rem",
	},
	content: {
		display: "flex",
		flex: 1,
		flexDirection: "column",
		gap: fr.spacing("2v"),
	},
	title: {
		margin: 0,
	},
	row: {
		display: "flex",
		alignItems: "flex-end",
		gap: fr.spacing("6v"),
		[fr.breakpoints.down("md")]: {
			flexDirection: "column",
			alignItems: "flex-start",
		},
	},
	text: {
		flex: 1,
		margin: 0,
		fontSize: "1.125rem",
		lineHeight: "1.75rem",
	},
	email: {
		fontWeight: 700,
	},
});
