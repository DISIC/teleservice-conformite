import { fr } from "@codegouvfr/react-dsfr";
import { cloneElement, Fragment, isValidElement, type ReactNode } from "react";
import { slugify } from "~/lib/slugify";
import Code from "./Code";

// Every published string (titles, conditions, méthodologies, annexes) is markdown: links, inline code, bold, lists.
// Glossary definitions also carry language spans and bare autolinks.
const INLINE =
	/\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|<span lang="([^"]+)">(.+?)<\/span>|<(https?:\/\/[^>\s]+)>/g;
const LIST_ITEM = /^[-*]\s+/;
const ORDERED_ITEM = /^\d+\.\s+/;
// Editorial pages split on h2 upstream, so only sub-headings reach the renderer.
const HEADING = /^(#{3,6})\s+(.+)$/;
// Markdown hard line break: a trailing backslash or two trailing spaces.
const HARD_BREAK = /\\$|\s{2,}$/;
// A line holding only {{name}} is replaced by the matching block from the caller.
const BLOCK_PLACEHOLDER = /^\{\{\s*([a-z0-9-]+)\s*\}\}$/;
// Editors style a paragraph with a DSFR class (e.g. fr-text--lead) by writing it as one-line HTML.
const CLASSED_PARAGRAPH = /^<p class="([^"]+)">(.*)<\/p>$/;
// "> " lines form a DSFR quote; a last line starting with "— " is its source.
const QUOTE_LINE = /^>\s?/;
const QUOTE_SOURCE = /^—\s+/;
// "| a | b |" lines form a table; a "| --- |" second line makes the first one its header row.
const TABLE_ROW = /^\|.*\|$/;
const TABLE_DIVIDER = /^\|(?:\s*:?-+:?\s*\|)+$/;

const tableCells = (row: string) =>
	row
		.slice(1, -1)
		.split(/(?<!\\)\|/)
		.map((cell) => cell.trim().replace(/\\\|/g, "|"));

type ListItem = { text: string; children: string[] };
type List = { ordered: boolean; items: ListItem[] };

// Attributes and accessible names take text, never elements.
export function toPlainText(source: string): string {
	return source.replace(
		INLINE,
		(_, linkText, __, code, bold, ___, spanText, autolink) =>
			[linkText, code, bold, spanText && toPlainText(spanText), autolink].find(
				(value) => value !== undefined,
			),
	);
}

// Joined source lines keep a "\n" where the author asked for a hard break.
const joinLines = (text: string, next: string) =>
	text.endsWith("\n") ? text + next : `${text} ${next}`;

// The DSFR marks a link opening a new window with its external icon; the title announces it to screen readers.
export const newWindowLinkProps = (text: string) => ({
	target: "_blank",
	rel: "noopener external",
	title: `${text} - nouvelle fenêtre`,
});

const isExternal = (href: string) => /^https?:\/\//.test(href);

export function renderMarkdownInline(
	text: string,
	options: { externalInNewWindow?: boolean } = {},
): ReactNode[] {
	const lines = text.replace(/\n+$/, "").split("\n");
	if (lines.length > 1)
		return lines.flatMap((line, index) => [
			...(index > 0 ? [<br key={`br${index}`} />] : []),
			<Fragment key={`line${index}`}>
				{renderMarkdownInline(line, options)}
			</Fragment>,
		]);
	const linkProps = (href: string, linkText: string) =>
		options.externalInNewWindow && isExternal(href)
			? newWindowLinkProps(linkText)
			: {};

	const nodes: ReactNode[] = [];
	let cursor = 0;

	for (const match of text.matchAll(INLINE)) {
		const [raw, linkText, href, code, bold, lang, spanText, autolink] = match;
		const start = match.index;

		if (start > cursor) nodes.push(text.slice(cursor, start));
		if (linkText && href)
			nodes.push(
				<a key={`${start}`} href={href} {...linkProps(href, linkText)}>
					{linkText}
				</a>,
			);
		else if (code) nodes.push(<Code key={`${start}`}>{code}</Code>);
		else if (bold) nodes.push(<strong key={`${start}`}>{bold}</strong>);
		else if (lang && spanText)
			nodes.push(
				<span key={`${start}`} lang={lang}>
					{renderMarkdownInline(spanText, options)}
				</span>,
			);
		else if (autolink)
			nodes.push(
				<a key={`${start}`} href={autolink} {...linkProps(autolink, autolink)}>
					{autolink}
				</a>,
			);

		cursor = start + raw.length;
	}

	if (cursor < text.length) nodes.push(text.slice(cursor));
	return nodes;
}

type HeadingTag = "h3" | "h4" | "h5" | "h6";

// Méthodologies are numbered steps whose sub-points are indented bullets: one nesting level, no deeper.
export function renderMarkdown(
	source: string,
	namedBlocks: Record<string, ReactNode> = {},
): ReactNode[] {
	const blocks: ReactNode[] = [];
	let paragraph: string[] = [];
	let list: List | undefined;
	let quote: string[] = [];
	let table: string[] = [];
	let lastHeading = "";

	// A data table needs a title (RGAA 5.3): the heading it sits under, visually hidden.
	const flushTable = () => {
		if (!table.length) return;
		const hasHeader = TABLE_DIVIDER.test(table[1] ?? "");
		const headers = hasHeader ? tableCells(table[0] ?? "") : undefined;
		const rows = (hasHeader ? table.slice(2) : table).map(tableCells);
		// An empty top-left header cell means the first column labels its row (RGAA 5.7).
		const rowHeaders = headers?.[0] === "";
		blocks.push(
			<div
				key={`t${blocks.length}`}
				className={fr.cx("fr-table", "fr-table--no-caption")}
			>
				<table>
					{lastHeading && <caption>{toPlainText(lastHeading)}</caption>}
					{headers && (
						<thead>
							<tr>
								{headers.map((cell, j) =>
									rowHeaders && j === 0 ? (
										<td key={j} />
									) : (
										<th key={j} scope="col">
											{renderMarkdownInline(cell)}
										</th>
									),
								)}
							</tr>
						</thead>
					)}
					<tbody>
						{rows.map((cells, i) => (
							<tr key={i}>
								{cells.map((cell, j) =>
									rowHeaders && j === 0 ? (
										<th key={j} scope="row">
											{renderMarkdownInline(cell)}
										</th>
									) : (
										<td key={j}>{renderMarkdownInline(cell)}</td>
									),
								)}
							</tr>
						))}
					</tbody>
				</table>
			</div>,
		);
		table = [];
	};

	const flushQuote = () => {
		if (!quote.length) return;
		const last = quote.at(-1) ?? "";
		const source = QUOTE_SOURCE.test(last)
			? last.replace(QUOTE_SOURCE, "")
			: undefined;
		const lines = source ? quote.slice(0, -1) : quote;
		blocks.push(
			<figure key={`q${blocks.length}`} className={fr.cx("fr-quote")}>
				<blockquote>
					<p>{renderMarkdownInline(lines.reduce(joinLines))}</p>
				</blockquote>
				{source && (
					<figcaption>
						<ul className={fr.cx("fr-quote__source")}>
							<li>{renderMarkdownInline(source)}</li>
						</ul>
					</figcaption>
				)}
			</figure>,
		);
		quote = [];
	};

	const flush = () => {
		flushQuote();
		flushTable();
		if (paragraph.length)
			blocks.push(
				<p key={`p${blocks.length}`}>
					{renderMarkdownInline(paragraph.reduce(joinLines))}
				</p>,
			);
		if (list) {
			const ListTag = list.ordered ? "ol" : "ul";
			blocks.push(
				<ListTag key={`${ListTag}${blocks.length}`}>
					{list.items.map((item, index) => (
						<li key={index}>
							{renderMarkdownInline(item.text)}
							{item.children.length > 0 && (
								<ul>
									{item.children.map((child, childIndex) => (
										<li key={childIndex}>{renderMarkdownInline(child)}</li>
									))}
								</ul>
							)}
						</li>
					))}
				</ListTag>,
			);
		}
		paragraph = [];
		list = undefined;
	};

	const pushItem = (ordered: boolean, text: string) => {
		if (paragraph.length || (list && list.ordered !== ordered)) flush();
		list ??= { ordered, items: [] };
		list.items.push({ text, children: [] });
	};

	for (const raw of source.split(/\r?\n/)) {
		const line = raw.trim();
		const text = HARD_BREAK.test(raw)
			? `${line.replace(/\\$/, "").trimEnd()}\n`
			: line;
		const indented = raw.length > line.length && /^\s/.test(raw);
		const lastItem = list?.items.at(-1);

		if (!line) {
			flush();
			continue;
		}
		if (!indented && TABLE_ROW.test(line)) {
			if (paragraph.length || list || quote.length) flush();
			table.push(line);
			continue;
		}
		flushTable();
		if (QUOTE_LINE.test(line)) {
			if (paragraph.length || list) flush();
			const quoted = line.replace(QUOTE_LINE, "");
			if (quoted) quote.push(quoted);
			continue;
		}
		flushQuote();
		if (indented && lastItem && LIST_ITEM.test(line)) {
			lastItem.children.push(text.replace(LIST_ITEM, ""));
			continue;
		}
		if (indented && lastItem) {
			const { children } = lastItem;
			const last = children.length - 1;
			if (last >= 0) children[last] = joinLines(children[last] ?? "", text);
			else lastItem.text = joinLines(lastItem.text, text);
			continue;
		}
		const placeholder = BLOCK_PLACEHOLDER.exec(line);
		if (placeholder) {
			const [, name = ""] = placeholder;
			if (!(name in namedBlocks))
				throw new Error(
					`Bloc inconnu {{${name}}} : blocs disponibles ${Object.keys(namedBlocks).join(", ") || "aucun"}`,
				);
			flush();
			blocks.push(
				<Fragment key={`b${blocks.length}`}>{namedBlocks[name]}</Fragment>,
			);
			continue;
		}
		const classed = CLASSED_PARAGRAPH.exec(line);
		if (classed) {
			flush();
			const [, className, text = ""] = classed;
			blocks.push(
				<p key={`p${blocks.length}`} className={className}>
					{renderMarkdownInline(text)}
				</p>,
			);
			continue;
		}
		const heading = HEADING.exec(line);
		if (heading) {
			flush();
			const [, hashes = "###", text = ""] = heading;
			lastHeading = text;
			const Tag = `h${hashes.length}` as HeadingTag;
			blocks.push(
				<Tag key={`h${blocks.length}`} id={slugify(text)}>
					{renderMarkdownInline(text)}
				</Tag>,
			);
			continue;
		}
		if (ORDERED_ITEM.test(line)) {
			pushItem(true, text.replace(ORDERED_ITEM, ""));
			continue;
		}
		if (LIST_ITEM.test(line)) {
			pushItem(false, text.replace(LIST_ITEM, ""));
			continue;
		}
		if (list) flush();
		paragraph.push(text);
	}

	flush();
	return blocks;
}

// Editorial pages: same space under every block, so a heading always sits at the same distance from what precedes it.
export function renderMarkdownPage(
	source: string,
	namedBlocks: Record<string, ReactNode> = {},
): ReactNode[] {
	const blocks = renderMarkdown(source, namedBlocks);
	return blocks.map((block, index) =>
		isValidElement<{ className?: string }>(block) && block.type !== Fragment
			? cloneElement(block, {
					className: [
						block.props.className,
						fr.cx(
							"fr-mt-0",
							index === blocks.length - 1 ? "fr-mb-0" : "fr-mb-3w",
						),
					]
						.filter(Boolean)
						.join(" "),
				})
			: block,
	);
}
