"use client";

import { fr } from "@codegouvfr/react-dsfr";
import Badge from "@codegouvfr/react-dsfr/Badge";
import Breadcrumb from "@codegouvfr/react-dsfr/Breadcrumb";
import Button from "@codegouvfr/react-dsfr/Button";
import type { ReactNode } from "react";
import { tss } from "tss-react";
import { renderMarkdownInline } from "./helpers/markdown";
import PictogramIllustration, {
	type IllustrationContent,
} from "./PictogramIllustration";
import type { ReferentielInfos, ReferentielStyle } from "./referentiels";

export type LinkButtonsProps = Pick<ReferentielInfos, "id" | "title"> &
	Pick<ReferentielStyle, "iconId" | "href">;

type HeroIllustration =
	| { pictogram?: never; imageSrc?: never; imageAlt?: never }
	| IllustrationContent;

type PageHeroProps = HeroIllustration & {
	breadcrumbCurrentPageLabel?: ReactNode;
	breadcrumbSegments?: {
		label: string;
		linkProps: {
			href: string;
		};
	}[];
	title: string;
	badge?: string;
	description?: string | ReactNode;
	linkButtons?: LinkButtonsProps[];
	backgroundColor: string;
	ellipseColor?: string;
	children?: ReactNode;
};

export default function PageHero(props: PageHeroProps) {
	const {
		breadcrumbCurrentPageLabel,
		breadcrumbSegments,
		title,
		badge,
		description,
		linkButtons,
		backgroundColor,
		ellipseColor,
		children,
	} = props;
	const illustration: IllustrationContent | undefined = props.pictogram
		? { pictogram: props.pictogram }
		: props.imageSrc
			? { imageSrc: props.imageSrc, imageAlt: props.imageAlt }
			: undefined;
	const { classes, cx } = useStyles({ backgroundColor });

	return (
		<div className={classes.hero}>
			<div className={cx(fr.cx("fr-container"), classes.container)}>
				{breadcrumbCurrentPageLabel && (
					<Breadcrumb
						currentPageLabel={breadcrumbCurrentPageLabel}
						homeLinkProps={{ href: "/" }}
						segments={breadcrumbSegments ?? []}
					/>
				)}
				<div className={classes.heroContent}>
					{illustration && (
						<PictogramIllustration
							{...illustration}
							className={classes.illustration}
							size={216}
							ellipseColor={ellipseColor}
						/>
					)}
					<div className={classes.heroText}>
						<h1 className={classes.title}>{title}</h1>
						{badge && (
							<Badge severity="info" small noIcon>
								{badge}
							</Badge>
						)}
						{description && (
							<p className={classes.description}>
								{typeof description === "string"
									? renderMarkdownInline(description, {
											externalInNewWindow: true,
										})
									: description}
							</p>
						)}
						{linkButtons && linkButtons.length > 0 && (
							<ul className={classes.referentielTags}>
								{linkButtons.map(({ id, title, iconId, href }) => (
									<li key={id}>
										<Button
											priority="secondary"
											size="small"
											iconId={iconId as never}
											iconPosition="left"
											linkProps={{ href }}
										>
											{title}
										</Button>
									</li>
								))}
							</ul>
						)}
						{children}
					</div>
				</div>
			</div>
		</div>
	);
}

const useStyles = tss
	.withName({ PageHero })
	.withParams<{ backgroundColor: string }>()
	.create(({ backgroundColor }) => ({
		hero: {
			backgroundColor,
			// Same height on every page: the breadcrumb takes from the content area, never adds to it.
			display: "flex",
			flexDirection: "column",
			minHeight: "28rem",
			paddingBlock: fr.spacing("3v"),
			[fr.breakpoints.down("md")]: {
				minHeight: "auto",
				paddingBlock: fr.spacing("6v"),
			},
		},
		container: {
			display: "flex",
			flexDirection: "column",
			justifyContent: "center",
			flex: 1,
			// The breadcrumb sits out of flow so the content is centred on the whole hero, with or without it.
			[fr.breakpoints.up("md")]: {
				position: "relative",
				"& .fr-breadcrumb": {
					position: "absolute",
					top: 0,
					insetInline: fr.spacing("3w"),
					marginBlock: 0,
					paddingTop: fr.spacing("3v"),
				},
			},
		},
		heroContent: {
			display: "flex",
			flexDirection: "row-reverse",
			alignItems: "center",
			gap: fr.spacing("13w"),
			[fr.breakpoints.down("md")]: {
				flexDirection: "column",
				alignItems: "stretch",
			},
		},
		heroText: {
			display: "flex",
			flex: 1,
			minWidth: 0,
			flexDirection: "column",
			alignItems: "flex-start",
			gap: fr.spacing("3v"),
		},
		title: {
			marginBottom: 0,
		},
		description: {
			fontSize: "1.25rem",
			lineHeight: "2rem",
			color: fr.colors.decisions.text.default.grey.default,
			marginBottom: 0,
		},
		referentielTags: {
			display: "flex",
			flexWrap: "wrap",
			gap: fr.spacing("3v"),
			listStyle: "none",
			margin: 0,
			padding: 0,
			marginTop: fr.spacing("3v"),
			[fr.breakpoints.down("md")]: {
				alignSelf: "stretch",
				flexDirection: "column",
				flexWrap: "nowrap",
				"& .fr-btn": {
					width: "100%",
					justifyContent: "flex-start",
				},
			},
		},
		// Zero layout height: the text alone sets the content height, the illustration stays centred on it.
		illustration: {
			height: 0,
			[fr.breakpoints.down("md")]: {
				display: "none",
			},
		},
	}));
