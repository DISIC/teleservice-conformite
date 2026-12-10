"use client";

import { fr } from "@codegouvfr/react-dsfr";
import type { ReactNode } from "react";
import { tss } from "tss-react";

interface MarkdownFlowProps {
	className?: string;
	children: ReactNode;
}

// Editorial pages: same space under every block, so a heading always sits at the same distance from what precedes it.
export default function MarkdownFlow({
	className,
	children,
}: MarkdownFlowProps) {
	const { classes, cx } = useStyles();

	return <div className={cx(classes.flow, className)}>{children}</div>;
}

const useStyles = tss.withName({ MarkdownFlow }).create({
	flow: {
		"&& > *": {
			marginTop: 0,
			marginBottom: fr.spacing("3w"),
		},
		"&& > :last-child": {
			marginBottom: 0,
		},
	},
});
