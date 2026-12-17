"use client";

import { fr } from "@codegouvfr/react-dsfr";
import { Download } from "@codegouvfr/react-dsfr/Download";
import CallOut, { type CallOutProps } from "@codegouvfr/react-dsfr/CallOut";
import Card, { type CardProps } from "@codegouvfr/react-dsfr/Card";
import { tss } from "tss-react";

interface DownloadCardProps {
	id: string;
	title: string;
	downloadProps?: {
		label: string;
		detail: string;
		href: string;
	}[];
	callOutProps?: Omit<CallOutProps, "children"> & { description: string };
	cardProps?: CardProps;
	titleClassName?: string;
	notice?: string;
}

export default function DownloadCard({
	id,
	title,
	downloadProps,
	callOutProps,
	cardProps,
	titleClassName = fr.cx("fr-h4"),
	notice,
}: DownloadCardProps) {
	const { classes, cx } = useStyles();
	const { description, ...callOut } = callOutProps ?? {};

	return (
		<div>
			<h2 id={id} className={titleClassName || undefined}>
				{title}
			</h2>
			{notice && <p>{notice}</p>}
			{callOutProps && (
				<CallOut
					{...callOut}
					className={cx(classes.callOut, callOutProps.className)}
				>
					{description}
				</CallOut>
			)}
			{downloadProps && (
				<ul className={classes.downloads}>
					{downloadProps.map(({ label, detail, href }) => (
						<li key={href + label}>
							<Download
								className={classes.download}
								details={detail}
								label={label}
								linkProps={{ href }}
							/>
						</li>
					))}
				</ul>
			)}
			{cardProps && (
				<div className={classes.cardContainer}>
					<Card
						{...cardProps}
						classes={{
							...cardProps.classes,
							img: cx(classes.cardImg, cardProps.classes?.img),
							imgTag: cx(classes.cardImgTag, cardProps.classes?.imgTag),
							title: cx(
								fr.cx("fr-h4"),
								classes.cardTitle,
								cardProps.classes?.title,
							),
							desc: cx(classes.cardDesc, cardProps.classes?.desc),
						}}
					/>
				</div>
			)}
		</div>
	);
}

const useStyles = tss.withName({ DownloadCard }).create({
	downloads: {
		display: "flex",
		flexDirection: "column",
		gap: fr.spacing("6v"),
		"&&": {
			marginBlock: 0,
		},
	},
	download: {
		"&&": {
			marginBottom: 0,
		},
	},
	callOut: {
		"&&": {
			marginBottom: fr.spacing("12v"),
		},
	},
	cardContainer: {
		marginTop: fr.spacing("12v"),
	},
	cardTitle: {
		"&& a": {
			color: fr.colors.decisions.text.title.grey.default,
		},
		"&& a::after": {
			width: "1.125rem",
			height: "1.125rem",
			backgroundColor: fr.colors.decisions.text.actionHigh.blueFrance.default,
		},
	},
	cardDesc: {
		"&&": {
			fontSize: "0.875rem",
			lineHeight: "1.5rem",
		},
	},
	cardImg: {
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: fr.colors.decisions.background.alt.blueFrance.default,
	},
	cardImgTag: {
		"&&&": {
			width: "7.5rem",
			height: "auto",
			aspectRatio: "auto",
			objectFit: "contain",
		},
	},
});
