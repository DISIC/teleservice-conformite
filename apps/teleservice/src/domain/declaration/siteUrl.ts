/** Two URLs name the same site when host (without "www.") and path match, ignoring case, protocol and a trailing slash. */
export const siteKey = (url: string): string | null => {
	let parsed: URL;
	try {
		parsed = new URL(url.trim());
	} catch {
		return null;
	}
	const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
	const path = parsed.pathname.replace(/\/+$/, "").toLowerCase();
	return `${host}${path}`;
};

export const DUPLICATE_SITE_MESSAGE =
	"Une déclaration a déjà été déposée pour ce site";
