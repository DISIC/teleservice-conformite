import * as crypto from "node:crypto";
import { TRPCError } from "@trpc/server";
import type { Payload } from "payload";
import z from "zod";
import type { AccessRight, Declaration, Entity } from "~/payload/payload-types";
import {
	getInvitationUserEmailHtml,
	getInviteAcceptRecapEmailHtml,
} from "~/emails";
import {
	createTRPCRouter,
	declarationProcedure,
	userProtectedProcedure,
} from "../trpc";
import { loadOwnedDeclaration } from "../utils/declaration-access";
import { detachUserLibraryLinks } from "./library/service";
import {
	findByIdPopulated,
	findPopulated,
	type PublicUser,
	publicUserSelect,
	toPublicUser,
} from "../utils/payload-helper";

type EmailToInviteUserDeclarationProps = {
	payload: Payload;
	emailToInvite: string;
	declaration: Pick<Declaration, "id" | "name">;
	invitedBy: { name: string };
	token: string;
	entity: Entity;
};

const getInviteExpiresAt = () =>
	new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

const sendEmailToInviteUserDeclaration = async ({
	payload,
	emailToInvite,
	declaration,
	invitedBy,
	token,
	entity,
}: EmailToInviteUserDeclarationProps) => {
	await payload.sendEmail({
		to: emailToInvite,
		subject: "Invitation à collaborer sur une déclaration",
		html: await getInviteAcceptRecapEmailHtml({
			link: `${process.env.NEXT_PUBLIC_BETTER_AUTH_URL}/accept-invite?token=${encodeURIComponent(token)}&email=${encodeURIComponent(emailToInvite)}`,
			fullName: `${invitedBy.name}`,
			declarationName: declaration?.name || `Déclaration #${declaration.id}`,
			administrationName: `${entity.name}`,
		}),
	});
};

export type AccessRightAugmented = Pick<
	AccessRight,
	"id" | "role" | "status" | "tmpUserEmail"
> & {
	user: PublicUser | null;
};

export const accessRightRouter = createTRPCRouter({
	getByDeclarationId: declarationProcedure.query(
		async ({ ctx }): Promise<AccessRightAugmented[]> => {
			const accessRights = await ctx.payload.find({
				collection: "access-rights",
				where: {
					declaration: { equals: ctx.declaration.id },
				},
				sort: "createdAt",
				limit: 100,
				depth: 1,
				select: { role: true, status: true, tmpUserEmail: true, user: true },
				populate: { users: publicUserSelect },
			});

			return accessRights.docs.map((ar) => ({
				id: ar.id,
				role: ar.role,
				status: ar.status,
				tmpUserEmail: ar.tmpUserEmail,
				user: toPublicUser(ar.user),
			}));
		},
	),

	create: declarationProcedure
		.input(z.object({ email: z.email(), role: z.enum(["admin"]) }))
		.mutation(async ({ input, ctx }) => {
			const { email, role } = input;
			const { declaration } = ctx;
			const declarationId = declaration.id;

			if (!declaration.entity)
				throw new TRPCError({
					code: "PRECONDITION_FAILED",
					message: "Declaration has no entity",
				});

			const isAccessRightExist = await ctx.payload.find({
				collection: "access-rights",
				where: {
					declaration: { equals: declarationId },
					or: [
						{ tmpUserEmail: { equals: email } },
						{ "user.email": { equals: email } },
					],
				},
				limit: 1,
			});

			if (isAccessRightExist.totalDocs > 0)
				throw new TRPCError({
					code: "CONFLICT",
					message: "Un droit d'accès existe déjà pour cet utilisateur.",
				});

			const users = await ctx.payload.find({
				collection: "users",
				where: {
					email: {
						equals: email,
					},
				},
				limit: 1,
				depth: 0,
				select: publicUserSelect,
			});

			// Pending invitees are stored by email and linked to their user on first signup.
			const user = users.totalDocs === 1 ? users.docs[0] : null;

			const token = crypto.randomBytes(32).toString("hex");
			const inviteTokenHash = crypto
				.createHash("sha256")
				.update(token)
				.digest("hex");

			const accessRight = await ctx.payload.create({
				collection: "access-rights",
				data: {
					declaration: declarationId,
					user: user ? user.id : null,
					tmpUserEmail: user ? null : email,
					role,
					status: "pending",
					inviteTokenHash,
					invitedBy: Number(ctx.session.user.id),
					inviteExpiresAt: getInviteExpiresAt(),
				},
				depth: 0,
			});

			await sendEmailToInviteUserDeclaration({
				payload: ctx.payload,
				emailToInvite: email,
				declaration,
				invitedBy: ctx.session.user,
				token,
				entity: declaration.entity,
			});

			return { id: accessRight.id };
		}),

	validateInvite: userProtectedProcedure
		.input(z.object({ token: z.string().regex(/^[0-9a-f]{64}$/) }))
		.mutation(async ({ input, ctx }) => {
			const { token } = input;

			const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

			const userExists = await ctx.payload.find({
				collection: "users",
				where: { id: { equals: Number(ctx.session.user.id) } },
				limit: 1,
				depth: 0,
				select: publicUserSelect,
			});

			const currentUser = userExists.docs[0];
			if (!currentUser)
				throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });

			const invites = await findPopulated(ctx.payload, {
				collection: "access-rights",
				where: {
					inviteTokenHash: { equals: tokenHash },
					status: { equals: "pending" },
				},
				limit: 1,
				depth: 2,
			});

			const invite = invites.docs[0];
			if (!invite || !invite.inviteExpiresAt || !invite.invitedBy)
				throw new TRPCError({ code: "NOT_FOUND" });

			const currentEntity = invite.declaration.entity;

			if (
				(invite.user && invite.user.id !== currentUser.id) ||
				(!invite.user &&
					invite.tmpUserEmail?.toLowerCase() !==
						currentUser.email.toLowerCase())
			)
				throw new TRPCError({ code: "UNAUTHORIZED" });

			const isExpired =
				invite.inviteExpiresAt && new Date(invite.inviteExpiresAt) < new Date();
			if (isExpired) throw new TRPCError({ code: "BAD_REQUEST" });

			const updatedInvite = await ctx.payload.update({
				collection: "access-rights",
				id: invite.id,
				data: {
					user: currentUser.id,
					status: "approved",
					tmpUserEmail: null,
					inviteExpiresAt: null,
					inviteTokenHash: null,
				},
				depth: 0,
			});

			const declarationListLink = `${process.env.NEXT_PUBLIC_BETTER_AUTH_URL}/dashboard/declarations`;

			await ctx.payload.sendEmail({
				to: invite.invitedBy.email,
				subject: "Invitation à collaborer sur une déclaration",
				html: await getInvitationUserEmailHtml({
					link: `${declarationListLink}/${invite.declaration.id}`,
					linkDeclarationList: declarationListLink,
					fullName: currentUser.name,
					declarationName:
						invite.declaration.name || `Déclaration #${invite.declaration.id}`,
					administrationName: currentEntity.name,
				}),
			});

			return { id: updatedInvite.id };
		}),

	resendInviteMail: userProtectedProcedure
		.input(z.number())
		.mutation(async ({ input: id, ctx }) => {
			const accessRight = await findByIdPopulated(
				ctx.payload,
				"access-rights",
				id,
				2,
			);

			if (!accessRight)
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Access right not found",
				});

			await loadOwnedDeclaration(
				ctx.payload,
				Number(ctx.session.user.id),
				accessRight.declaration.id,
			);

			const currentEntity = accessRight.declaration.entity;

			if (accessRight.status !== "pending")
				throw new TRPCError({
					code: "BAD_REQUEST",
					message: "Only pending invites can be resent",
				});

			const token = crypto.randomBytes(32).toString("hex");
			const inviteTokenHash = crypto
				.createHash("sha256")
				.update(token)
				.digest("hex");

			await ctx.payload.update({
				collection: "access-rights",
				id,
				data: {
					inviteTokenHash,
					inviteExpiresAt: getInviteExpiresAt(),
				},
				depth: 0,
			});

			await sendEmailToInviteUserDeclaration({
				payload: ctx.payload,
				emailToInvite:
					accessRight.tmpUserEmail || (accessRight.user?.email as string),
				declaration: accessRight.declaration,
				invitedBy: { name: ctx.session.user.name },
				token,
				entity: currentEntity,
			});

			return { id: accessRight.id };
		}),

	delete: userProtectedProcedure
		.input(z.number())
		.mutation(async ({ input: id, ctx }) => {
			const accessRight = await ctx.payload.findByID({
				collection: "access-rights",
				id,
				depth: 0,
			});

			if (!accessRight)
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Access right not found",
				});

			const declaration = await loadOwnedDeclaration(
				ctx.payload,
				Number(ctx.session.user.id),
				accessRight.declaration as number,
			);

			await ctx.payload.delete({
				collection: "access-rights",
				id,
				depth: 0,
			});

			if (typeof accessRight.user === "number") {
				await detachUserLibraryLinks(
					ctx.payload,
					declaration,
					accessRight.user,
				);
			}

			return { id };
		}),
});
