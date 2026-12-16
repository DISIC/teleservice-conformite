import { createTRPCRouter } from "~/server/api/trpc";
import { albertRouter } from "./routers/albert";
import { auditRouter } from "./routers/audit";
import { declarationRouter } from "./routers/declaration";
import { contactRouter, libraryRouter, schemaRouter } from "./routers/library";
import { settingsRouter } from "./routers/settings";

export const appRouter = createTRPCRouter({
	declaration: declarationRouter,
	audit: auditRouter,
	contact: contactRouter,
	schema: schemaRouter,
	library: libraryRouter,
	albert: albertRouter,
	settings: settingsRouter,
});

export type AppRouter = typeof appRouter;
