import type { ParsedUrlQuery } from "node:querystring";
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
	findDeclarationIdBySlug,
	loadOwnedDeclaration,
	trackDeclarationVisit,
} from "~/server/api/utils/declaration-access";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";
import { authPages } from "~/lib/auth";
import {
	type DeclarationPage,
	declarationPagePath,
} from "~/domain/declaration/pagePath";

export interface DeclarationParams extends ParsedUrlQuery {
	id?: string;
	slug?: string;
}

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

/** Page-side counterpart of `declarationProcedure`: resolves the session and the
 *  owned declaration from `[id]` or `[slug]`, or `null` when either is missing. */
export async function loadDeclarationForPage(
	context: GetServerSidePropsContext,
	options: {
		trash?: boolean;
		/** The `[id]` segment carries a slug, as on the preview beside the details page;
		 *  a numeric id is not accepted there. */
		bySlug?: boolean;
	} = {},
) {
	const { bySlug = false, ...accessOptions } = options;
	const { id, slug = bySlug ? id : undefined } = (context.params ??
		{}) as DeclarationParams;

	const [payload, session] = await Promise.all([
		getPayload({ config }),
		readPageSession(context),
	]);

	if (!session) return { payload, session, declaration: null };

	const declarationId =
		slug !== undefined
			? await findDeclarationIdBySlug(payload, slug, { acceptId: !bySlug })
			: Number.parseInt(id ?? "", 10);

	if (declarationId === null || Number.isNaN(declarationId))
		return { payload, session, declaration: null };

	const declaration = await loadOwnedDeclaration(
		payload,
		Number(session.user.id),
		declarationId,
		accessOptions,
	).catch(() => null);

	return { payload, session, declaration };
}

export async function guardDeclaration(
	context: GetServerSidePropsContext,
	options?: {
		includeLibrary?: boolean;
		/** Marks this visit and returns `hasVisitedBefore` alongside the declaration. */
		trackVisit?: boolean;
		bySlug?: boolean;
	},
): Promise<
	| { redirect: Redirect }
	| { props: NotFoundProps }
	| { props: DeclarationProps & Partial<LibraryProps> & Partial<VisitProps> }
> {
	const {
		includeLibrary = false,
		trackVisit = false,
		bySlug = false,
	} = options ?? {};

	const { payload, session, declaration } = await loadDeclarationForPage(
		context,
		{ trash: true, bySlug },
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

/** Sends a pre-slug numeric URL to the declaration's slug URL. */
export function slugRedirect(
	context: GetServerSidePropsContext,
	declaration: { id: number; slug?: string | null },
	page: DeclarationPage,
): { redirect: Redirect } | null {
	const { slug } = (context.params ?? {}) as DeclarationParams;
	if (!declaration.slug || slug === declaration.slug) return null;
	return {
		redirect: {
			destination: declarationPagePath(declaration, page),
			permanent: true,
		},
	};
}
