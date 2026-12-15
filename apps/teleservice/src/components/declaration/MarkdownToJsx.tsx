import { fr } from "@codegouvfr/react-dsfr";
import Markdown from "react-markdown";
import { tss } from "tss-react";
import { OBSOLETE_NOTICE_CLASS } from "~/domain/declaration/deposited/markdown";
import { rehypePlugins, remarkPlugins } from "./markdownPlugins";

type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

const HEADING_CLASS: Record<HeadingLevel, string> = {
	h1: fr.cx("fr-h2"),
	h2: fr.cx("fr-h3"),
	h3: fr.cx("fr-h5"),
	h4: fr.cx("fr-h6"),
	h5: fr.cx("fr-h6"),
	h6: fr.cx("fr-h6"),
};

export default function MarkdownToJsx({
	content,
	mode = "deposited",
}: {
	content: string;
	mode?: "deposited" | "preview";
}) {
	const { classes } = useStyles();

	// In preview the content sits under the page's h1 and its "Prévisualiser la déclaration" h2.
	const headingRenderer =
		(from: HeadingLevel) =>
		(
			props: React.DetailedHTMLProps<
				React.HTMLAttributes<HTMLHeadingElement>,
				HTMLHeadingElement
			>,
		) => {
			const level = Number(from.slice(1));
			const tagLevel = mode === "preview" ? Math.min(6, level + 2) : level;
			const Tag = `h${tagLevel}` as HeadingLevel;
			return <Tag {...props} className={HEADING_CLASS[from]} />;
		};

	const linkRenderer = (
		props: React.DetailedHTMLProps<
			React.AnchorHTMLAttributes<HTMLAnchorElement>,
			HTMLAnchorElement
		>,
	) => {
		const external = /^https?:\/\//i.test(props.href ?? "");
		const label =
			typeof props.children === "string" ? props.children : props.href;
		const newTabProps = external
			? {
					target: "_blank",
					rel: "noopener noreferrer",
					title: `${label} - nouvelle fenêtre`,
				}
			: {};

		return (
			<a {...props} {...newTabProps} className={classes.link}>
				{props.children}
			</a>
		);
	};

	const components = {
		a: linkRenderer,
		h1: headingRenderer("h1"),
		h2: headingRenderer("h2"),
		h3: headingRenderer("h3"),
		h4: headingRenderer("h4"),
		h5: headingRenderer("h5"),
		h6: headingRenderer("h6"),
	};

	return (
		<div className={classes.markdownContainer}>
			<Markdown
				remarkPlugins={remarkPlugins}
				rehypePlugins={rehypePlugins}
				components={components}
			>
				{content}
			</Markdown>
		</div>
	);
}

const useStyles = tss.withName({ MarkdownToJsx }).create({
	link: {
		color: fr.colors.decisions.text.actionHigh.blueFrance.default,
	},
	markdownContainer: {
		minWidth: 0,
		maxWidth: "100%",
		overflowWrap: "anywhere",
		"pre, code": {
			whiteSpace: "pre-wrap",
		},
		"img, video, iframe": {
			maxWidth: "100%",
			height: "auto",
		},
		table: {
			display: "block",
			maxWidth: "100%",
			overflowX: "auto",
		},
		"p, ul, ol": {
			marginTop: 0,
			marginBottom: fr.spacing("6v"),
		},
		"ul, ol": {
			paddingLeft: fr.spacing("8v"),
		},
		"li:last-child > p:last-child": {
			marginBottom: 0,
		},
		"h1, h2, h3, h4, h5, h6": {
			marginTop: fr.spacing("8v"),
			marginBottom: fr.spacing("4v"),
		},
		"h1:first-of-type": {
			marginTop: 0,
		},
		".fr-badge": {
			marginBottom: fr.spacing("4v"),
		},
		[`.${OBSOLETE_NOTICE_CLASS}`]: {
			backgroundColor: fr.colors.options.redMarianne._975_75.default,
			padding: fr.spacing("6v"),
			marginBottom: fr.spacing("6v"),
			"& .fr-badge": { marginBottom: fr.spacing("2v") },
			"& p": { marginBottom: fr.spacing("1v") },
			"& p:last-child": { marginBottom: 0 },
		},
	},
});
