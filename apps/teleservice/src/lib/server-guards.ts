import config from "@payload-config";
import { getSessionCookie } from "better-auth/cookies";
import type { GetServerSidePropsContext, Redirect } from "next";
import { getPayload } from "payload";
import type {
	NotFoundProps,
	NotFoundReason,
} from "~/components/layout/NotFoundPage";
import type { Contact, Entity, Schema } from "~/payload/payload-types";
import {
	findDeclarationIdByHash,
	loadOwnedDeclaration,
	trackDeclarationVisit,
} from "~/server/api/utils/declaration-access";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";
import { authPages } from "~/lib/auth";

/** The details page names its declaration by id, the preview and public pages by hash. */
export type DeclarationLookup = { id: string } | { hash: string };

export interface DeclarationProps {
	declaration: PopulatedDeclaration;
}

export interface VisitProps {
	/** The declarant has already opened this declaration once and come back. */
	hasVisitedBefore: boolean;
}

export interface LibraryProps {
	libraryContacts: Contact[];
	librarySchemas: Schema[];
}

// The proxy only checks that a session cookie exists, so a cookie without a live session must be dropped here.
const expiredSessionCookies = [
	"better-auth.session_token=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax",
	"__Secure-better-auth.session_token=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax",
];

export async function readPageSession(context: GetServerSidePropsContext) {
	const requestHeaders = new Headers(context.req.headers as HeadersInit);
	const { headers, response } = await authPages.api.getSession({
		headers: requestHeaders,
		returnHeaders: true,
	});
	const setCookie = headers.getSetCookie();
	if (!response && getSessionCookie(requestHeaders))
		setCookie.push(...expiredSessionCookies);
	if (setCookie.length > 0) context.res.setHeader("Set-Cookie", setCookie);
	return response;
}

export function notFoundResponse(
	context: GetServerSidePropsContext,
	notFound: NotFoundReason,
	isAuthenticated: boolean,
): { props: NotFoundProps } {
	context.res.statusCode = 404;
	return { props: { notFound, isAuthenticated } };
}

export async function loadEntityForPage(context: GetServerSidePropsContext) {
	const [payload, session] = await Promise.all([
		getPayload({ config }),
		readPageSession(context),
	]);

	if (!session) return { payload, session: null, entity: null };

	const user = await payload
		.findByID({
			collection: "users",
			id: Number(session.user.id),
			depth: 1,
			select: { entity: true },
		})
		.catch(() => null);
	const entity =
		user?.entity && typeof user.entity === "object"
			? (user.entity as Entity)
			: null;

	return { payload, session, entity };
}

/** Page-side counterpart of `declarationProcedure`. */
export async function loadDeclarationForPage(
	context: GetServerSidePropsContext,
	lookup: DeclarationLookup,
	options: { trash?: boolean } = {},
) {
	const [payload, session] = await Promise.all([
		getPayload({ config }),
		readPageSession(context),
	]);

	if (!session) return { payload, session, declaration: null };

	const declarationId =
		"hash" in lookup
			? await findDeclarationIdByHash(payload, lookup.hash)
			: Number.parseInt(lookup.id, 10);

	if (declarationId === null || Number.isNaN(declarationId))
		return { payload, session, declaration: null };

	const declaration = await loadOwnedDeclaration(
		payload,
		Number(session.user.id),
		declarationId,
		options,
	).catch(() => null);

	return { payload, session, declaration };
}

export async function guardDeclaration(
	context: GetServerSidePropsContext,
	lookup: DeclarationLookup,
	options?: {
		includeLibrary?: boolean;
		/** Marks this visit and returns `hasVisitedBefore` alongside the declaration. */
		trackVisit?: boolean;
	},
): Promise<
	| { redirect: Redirect }
	| { props: NotFoundProps }
	| { props: DeclarationProps & Partial<LibraryProps> & Partial<VisitProps> }
> {
	const { includeLibrary = false, trackVisit = false } = options ?? {};

	const { payload, session, declaration } = await loadDeclarationForPage(
		context,
		lookup,
		{ trash: true },
	);

	if (!session) return { redirect: { destination: "/", permanent: false } };
	if (!declaration) return notFoundResponse(context, "page", true);
	if (declaration.deletedAt)
		return notFoundResponse(context, "deletedDeclaration", true);

	const props: DeclarationProps & Partial<LibraryProps> & Partial<VisitProps> =
		{ declaration };

	if (trackVisit) {
		props.hasVisitedBefore = await trackDeclarationVisit(
			payload,
			Number(session.user.id),
			declaration.id,
		);
	}

	if (includeLibrary) {
		const userId = Number(session.user.id);
		const [contacts, schemas] = await Promise.all([
			payload.find({
				collection: "contacts",
				where: { user: { equals: userId } },
				limit: 100,
				depth: 0,
			}),
			payload.find({
				collection: "schemas",
				where: { user: { equals: userId } },
				limit: 100,
				depth: 0,
			}),
		]);
		props.libraryContacts = contacts.docs;
		props.librarySchemas = schemas.docs;
	}

	return { props };
}
