import type { Options } from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import {
	DECLARATION_DATES_CLASS,
	HINT_TEXT_CLASS,
	OBSOLETE_NOTICE_CLASS,
} from "~/domain/declaration/deposited/markdown";

const BADGE_CLASSES = [
	"fr-badge",
	"fr-badge--success",
	"fr-badge--info",
	"fr-badge--warning",
	"fr-badge--error",
	"fr-badge--new",
	"fr-badge--sm",
	"fr-badge--no-icon",
];

// The generated markdown embeds badges, the obsolete notice, the dates line, hint text and <br/>; user-typed HTML must not survive.
const schema = {
	...defaultSchema,
	attributes: {
		...defaultSchema.attributes,
		div: [
			...(defaultSchema.attributes?.div ?? []),
			["className", OBSOLETE_NOTICE_CLASS],
		],
		p: [
			...(defaultSchema.attributes?.p ?? []),
			["className", ...BADGE_CLASSES, "fr-h6", DECLARATION_DATES_CLASS],
		],
		span: [
			...(defaultSchema.attributes?.span ?? []),
			["className", HINT_TEXT_CLASS],
		],
	},
};

export const remarkPlugins: Options["remarkPlugins"] = [remarkGfm];

export const rehypePlugins: Options["rehypePlugins"] = [
	rehypeRaw,
	[rehypeSanitize, schema],
];
