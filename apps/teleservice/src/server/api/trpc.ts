import { initTRPC, TRPCError } from "@trpc/server";
import type { CreateNextContextOptions } from "@trpc/server/adapters/next";
import superjson from "superjson";
import z, { ZodError } from "zod";
import { auth } from "~/lib/auth";
import getPayloadClient from "../../payload/payloadClient";
import { loadOwnedDeclaration } from "./utils/declaration-access";

export type BetterAuthSession = Awaited<ReturnType<typeof auth.api.getSession>>;

export const createTRPCContext = async (_opts: CreateNextContextOptions) => {
	const payload = await getPayloadClient({
		seed: false,
	});

	const session = await auth.api.getSession({
		headers: new Headers(_opts.req.headers as HeadersInit),
	});

	return {
		payload,
		session,
		req: _opts.req,
	};
};

const MAX_REPORTED_ISSUES = 20;

/** A rejected input reports a bounded issue list: its size must not grow with the request. */
export function formatError<TShape extends { message: string; data: object }>({
	shape,
	error,
}: {
	shape: TShape;
	error: { cause?: unknown };
}) {
	if (!(error.cause instanceof ZodError))
		return { ...shape, data: { ...shape.data, zodError: null } };
	return {
		...shape,
		message: "Données invalides",
		data: {
			...shape.data,
			zodError: error.cause.issues
				.slice(0, MAX_REPORTED_ISSUES)
				.map(({ path, message }) => ({ path, message })),
		},
	};
}

const t = initTRPC.context<typeof createTRPCContext>().create({
	transformer: superjson,
	errorFormatter: formatError,
});

const isAuthedAsUser = t.middleware(async ({ next, ctx }) => {
	const userId = Number(ctx.session?.user?.id);

	if (!userId || !ctx.session) {
		throw new TRPCError({
			code: "UNAUTHORIZED",
			message: "Missing or invalid session",
		});
	}

	const user = await ctx.payload.findByID({
		collection: "users",
		id: userId,
		depth: 0,
		select: { email: true },
	});

	if (!user) {
		throw new TRPCError({
			code: "UNAUTHORIZED",
			message: "User not found",
		});
	}

	return next({
		ctx: { session: ctx.session },
	});
});

export const createTRPCCallerFactory = t.createCallerFactory;

export const createTRPCRouter = t.router;

export const publicProcedure = t.procedure;

export const userProtectedProcedure = t.procedure.use(isAuthedAsUser);

/** Declaration-scoped procedures resolve the owned declaration at the seam:
 *  a body that forgets the guard cannot exist — it has no `ctx.declaration`. */
export const declarationProcedure = userProtectedProcedure
	.input(z.object({ declarationId: z.number() }))
	.use(async ({ ctx, input, next }) => {
		const declaration = await loadOwnedDeclaration(
			ctx.payload,
			Number(ctx.session.user.id),
			input.declarationId,
		);

		return next({ ctx: { declaration } });
	});
