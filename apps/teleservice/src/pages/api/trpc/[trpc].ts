import { createNextApiHandler } from "@trpc/server/adapters/next";

import { appRouter } from "~/server/api/root";
import { createTRPCContext } from "~/server/api/trpc";

// Fits the largest save, four audit textareas at their limit in ordinary French text.
export const config = { api: { bodyParser: { sizeLimit: "100kb" } } };

const CACHEABLE_PUBLIC_PATHS = new Set(["settings.faq"]);

export default createNextApiHandler({
	router: appRouter,
	createContext: createTRPCContext,
	responseMeta({ info, errors, type }) {
		const calls = info?.calls;
		if (
			type === "query" &&
			errors.length === 0 &&
			calls &&
			calls.length > 0 &&
			calls.every((call) => CACHEABLE_PUBLIC_PATHS.has(call.path))
		) {
			return {
				headers: new Headers({
					"Cache-Control":
						"public, s-maxage=300, stale-while-revalidate=600",
				}),
			};
		}
		return {};
	},
	onError:
		process.env.NODE_ENV === "development"
			? ({ path, error }) => {
					console.error(
						`❌ tRPC failed on ${path ?? "<no-path>"}: ${error.message}`,
					);
				}
			: undefined,
});
