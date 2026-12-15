import z from "zod";

type IssuePath = (string | number)[];
type IssueCtx = {
	addIssue: (issue: {
		code: "custom";
		path: IssuePath;
		message: string;
	}) => void;
};

const URL_MESSAGE = "Lien invalide (ex: https://www.example.fr)";

export const SHORT_TEXT_MAX = 300;
export const URL_MAX = 2048;
export const EMAIL_MAX = 320;
export const LONG_TEXT_MAX = 15_000;
export const LIST_MAX = 50;

const tooLong = (max: number) =>
	`${max.toLocaleString("fr-FR")} caractères maximum`;

export const LIST_TOO_LONG_MESSAGE = `${LIST_MAX} éléments maximum`;
export const LIST_ITEM_TOO_LONG_MESSAGE = `${tooLong(SHORT_TEXT_MAX)} par élément`;

const LENGTH_BOUND_MESSAGES = new Set([
	...[SHORT_TEXT_MAX, URL_MAX, EMAIL_MAX, LONG_TEXT_MAX].map(tooLong),
	LIST_TOO_LONG_MESSAGE,
	LIST_ITEM_TOO_LONG_MESSAGE,
]);

/** A length bound the server enforces on every save of the field's Section. */
export const isLengthBoundMessage = (message: string) =>
	LENGTH_BOUND_MESSAGES.has(message);

export const shortText = () =>
	z.string().max(SHORT_TEXT_MAX, tooLong(SHORT_TEXT_MAX));
export const urlText = () => z.string().max(URL_MAX, tooLong(URL_MAX));
export const emailText = () => z.string().max(EMAIL_MAX, tooLong(EMAIL_MAX));
export const longText = () =>
	z.string().max(LONG_TEXT_MAX, tooLong(LONG_TEXT_MAX));

/** The length is checked before any item, so an oversized list costs one issue, not one per item. */
export const boundedList = <T extends z.ZodType>(item: T) =>
	z
		.custom<z.input<T>[]>(
			(value) => Array.isArray(value) && value.length <= LIST_MAX,
			LIST_TOO_LONG_MESSAGE,
		)
		.pipe(z.array(item));

const httpUrl = z.url({ protocol: /^https?$/ });

/** Only http(s) URLs are links: any other scheme (javascript:, data:…) can run code when clicked. */
export function isHttpUrl(value: string | null | undefined): value is string {
	return httpUrl.safeParse(value).success;
}

/** URL format is checked only once a value exists; emptiness stays a
 *  completeness concern owned by each schema's own required rules. */
export function optionalUrlIssue(
	ctx: IssueCtx,
	path: IssuePath,
	value: string,
) {
	if (value && !isHttpUrl(value))
		ctx.addIssue({ code: "custom", path, message: URL_MESSAGE });
}

/** Required URL: empty and malformed both read as an invalid link. */
export function requiredUrlIssue(
	ctx: IssueCtx,
	path: IssuePath,
	value: string,
) {
	if (!isHttpUrl(value))
		ctx.addIssue({ code: "custom", path, message: URL_MESSAGE });
}

export function requiredIssue(
	ctx: IssueCtx,
	path: IssuePath,
	value: string | undefined,
	message: string,
) {
	if (!value) ctx.addIssue({ code: "custom", path, message });
}

export const INVALID_DATE_MESSAGE = "Date invalide";

export const DATE_FORMAT_HINT =
	"Format attendu : jj/mm/aaaa, par exemple 06/06/2026.";

/** Earliest accepted date: a typed year like `0030` is a typo, and Postgres cannot read it back. */
export const MIN_DATE = "1900-01-01";

/** A date input typed by hand can hold an impossible date (e.g. a 5-digit year or year 0030). */
export function isValidDate(value: string | undefined): value is string {
	return z.iso.date().safeParse(value).success && value! >= MIN_DATE;
}

/** Optional date field: empty, or a valid date from {@link MIN_DATE} on. */
export const optionalDateField = z
	.string()
	.max("YYYY-MM-DD".length, INVALID_DATE_MESSAGE)
	.refine((value) => value === "" || isValidDate(value), {
		message: INVALID_DATE_MESSAGE,
	});

const DATE = new Intl.DateTimeFormat("en-CA", {
	timeZone: "Europe/Paris",
});

/** Today as `YYYY-MM-DD` in Paris time, so the browser, SSR and the UTC server agree on the date. */
export function todayIsoDate(now = new Date()): string {
	return DATE.format(now);
}

/** Format rule for a date whose field is only shown conditionally; the schema decides when it applies. */
export function invalidDateIssue(
	ctx: IssueCtx,
	path: IssuePath,
	value: string,
) {
	if (value && !isValidDate(value))
		ctx.addIssue({ code: "custom", path, message: INVALID_DATE_MESSAGE });
}

export function notFutureDateIssue(
	ctx: IssueCtx,
	path: IssuePath,
	value: string,
	message: string,
) {
	if (value && value > todayIsoDate())
		ctx.addIssue({ code: "custom", path, message });
}

export const LIST_FORMAT_MESSAGE = "Le format est invalide";

export const BULLET_PREFIX = "- ";

const ITEM = /^[-•–—](?:\s+(.*))?$/;

/** One "- item" per line; blank lines and empty bullets are ignored. `null` when any other line is present. */
export function parseBulletList(text: string): string[] | null {
	const items: string[] = [];
	for (const line of text.split("\n")) {
		const trimmed = line.trim();
		if (trimmed === "") continue;
		const match = ITEM.exec(trimmed);
		if (!match) return null;
		if (match[1]) items.push(match[1].trim());
	}
	return items;
}

// An item spanning several lines would break the one-item-per-line format.
export const toBulletList = (items: readonly string[]): string =>
	items
		.map((item) => `${BULLET_PREFIX}${item.replace(/\s*\n\s*/g, " ")}`)
		.join("\n");
