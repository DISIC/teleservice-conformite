import z from "zod";
import { contact, contactDraft } from "~/forms/contact/contactSchema";
import { schemaDraft, schemaForm } from "~/forms/schema/schemaSchema";
import {
	createTRPCRouter,
	declarationProcedure,
	userProtectedProcedure,
} from "../../trpc";
import { saveSection } from "../../utils/section-write";
import * as service from "./service";

export type { LibrarySectionKind } from "./service";

export const contactRouter = createTRPCRouter({
	upsert: declarationProcedure
		.input(z.object({ values: contactDraft }))
		.mutation(async ({ input, ctx }) => ({
			data: await saveSection(
				ctx.payload,
				ctx.declaration,
				"contact",
				input.values,
			),
		})),
});

export const schemaRouter = createTRPCRouter({
	upsert: declarationProcedure
		.input(z.object({ values: schemaDraft }))
		.mutation(async ({ input, ctx }) => ({
			data: await saveSection(
				ctx.payload,
				ctx.declaration,
				"schema",
				input.values,
			),
		})),
	skip: declarationProcedure.mutation(async ({ ctx }) => ({
		data: await service.skipSchema(ctx.payload, ctx.declaration),
	})),
});

const upsertInput = <V extends z.ZodType>(values: V) =>
	z.object({ values, id: z.number().optional() });

function libraryRouterFor<
	K extends service.LibrarySectionKind,
	U extends z.ZodType<{ values: service.ParentValues<K>; id?: number }>,
>(kind: K, upsertParentInput: U) {
	return createTRPCRouter({
		list: userProtectedProcedure.query(({ ctx }) =>
			service.listParents(ctx.payload, Number(ctx.session.user.id), kind),
		),
		upsert: userProtectedProcedure
			.input(upsertParentInput)
			.mutation(({ input, ctx }) =>
				service.upsertParent(
					ctx.payload,
					Number(ctx.session.user.id),
					kind,
					input.values,
					input.id,
				),
			),
		delete: userProtectedProcedure
			.input(z.object({ id: z.number() }))
			.mutation(({ input, ctx }) =>
				service.deleteParent(
					ctx.payload,
					Number(ctx.session.user.id),
					kind,
					input.id,
				),
			),
		link: declarationProcedure
			.input(z.object({ parentId: z.number() }))
			.mutation(async ({ input, ctx }) => ({
				data: await service.linkParent(
					ctx.payload,
					Number(ctx.session.user.id),
					kind,
					ctx.declaration,
					input.parentId,
				),
			})),
		linkedDeclarations: userProtectedProcedure
			.input(z.object({ id: z.number() }))
			.query(({ input, ctx }) =>
				service.getLinkedDeclarations(
					ctx.payload,
					Number(ctx.session.user.id),
					kind,
					input.id,
				),
			),
	});
}

export const libraryRouter = createTRPCRouter({
	contact: libraryRouterFor("contact", upsertInput(contact)),
	schema: libraryRouterFor("schema", upsertInput(schemaForm)),
});
