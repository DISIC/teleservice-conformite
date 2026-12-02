"use client";

import { fr } from "@codegouvfr/react-dsfr";
import Card from "@codegouvfr/react-dsfr/Card";
import type { ReferentielId } from "@rgaa/content";
import type { ReactNode } from "react";
import { tss } from "tss-react";
import PictogramIllustration from "../rgaa/PictogramIllustration";
import { getReferentielStyle } from "../rgaa/referentiels";

export type ReferentielCard = {
	id: ReferentielId;
	title: string;
	description: ReactNode;
};

export default function ReferentielCards({
	referentiels,
}: {
	referentiels: ReferentielCard[];
}) {
	const { classes } = useStyles();

	return (
		<ul className={classes.list}>
			{referentiels.map(({ id, title, description }) => {
				const style = getReferentielStyle(id);
				return (
					<li key={id}>
						<Card
							title={title}
							titleAs="h3"
							desc={description}
							enlargeLink
							linkProps={{ href: style.href }}
							className={classes.card}
							imageComponent={
								<div
									className={classes.media}
									style={{ backgroundColor: style.heroPagebackgroundColor }}
									aria-hidden="true"
								>
									<PictogramIllustration
										pictogram={style.pictogram}
										size={132}
										ellipseColor={style.circleBackgroundColor}
									/>
								</div>
							}
						/>
					</li>
				);
			})}
		</ul>
	);
}

const useStyles = tss.withName({ ReferentielCards }).create({
	list: {
		listStyle: "none",
		margin: 0,
		padding: 0,
		display: "grid",
		gridTemplateColumns: "repeat(3, 1fr)",
		gap: fr.spacing("6v"),
		[fr.breakpoints.down("md")]: {
			gridTemplateColumns: "1fr",
		},
	},
	card: {
		height: "100%",
	},
	media: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		aspectRatio: "368 / 216",
	},
});
