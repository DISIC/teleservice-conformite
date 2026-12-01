"use client";

import { fr } from "@codegouvfr/react-dsfr";
import type { ReactNode } from "react";
import { tss } from "tss-react";

export type Highlight = { title: string; body: ReactNode };

export default function HighlightTiles({
	highlights,
}: {
	highlights: Highlight[];
}) {
	const { classes, cx } = useStyles();

	return (
		<ul className={classes.list}>
			{highlights.map(({ title, body }) => (
				<li key={title} className={classes.tile}>
					<h2 className={cx(fr.cx("fr-h3"), classes.title)}>{title}</h2>
					<div className={classes.body}>{body}</div>
				</li>
			))}
		</ul>
	);
}

const useStyles = tss.withName({ HighlightTiles }).create({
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
	tile: {
		display: "flex",
		flexDirection: "column",
		gap: fr.spacing("4v"),
		padding: fr.spacing("10v"),
		backgroundColor: fr.colors.decisions.background.alt.blueFrance.default,
	},
	title: {
		margin: 0,
	},
	body: {
		color: fr.colors.decisions.text.default.grey.default,
		"& p:last-child": { marginBottom: 0 },
	},
});
