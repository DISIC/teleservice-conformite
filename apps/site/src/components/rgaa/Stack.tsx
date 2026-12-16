"use client";

import { fr } from "@codegouvfr/react-dsfr";
import type { SpacingToken } from "@codegouvfr/react-dsfr/fr/spacing";
import type { CSSProperties, ReactNode } from "react";
import { tss } from "tss-react";

interface StackProps {
	gap: SpacingToken;
	alignItems?: CSSProperties["alignItems"];
	className?: string;
	children: ReactNode;
}

export default function Stack({
	gap,
	alignItems,
	className,
	children,
}: StackProps) {
	const { classes, cx } = useStyles({ gap, alignItems });

	return <div className={cx(classes.stack, className)}>{children}</div>;
}

const useStyles = tss
	.withName({ Stack })
	.withParams<Pick<StackProps, "gap" | "alignItems">>()
	.create(({ gap, alignItems }) => ({
		stack: {
			display: "flex",
			flexDirection: "column",
			alignItems,
			gap: fr.spacing(gap),
		},
	}));
