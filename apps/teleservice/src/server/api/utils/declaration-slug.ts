import { createHash } from "node:crypto";
import type {
	CollectionAfterChangeHook,
	CollectionBeforeChangeHook,
} from "payload";

const SLUG_LENGTH = 16;

/** Set once at creation and never recomputed: renaming must not break a published link. */
export function declarationSlug(id: number, name: string | null | undefined) {
	return createHash("sha256")
		.update(`${id}:${name ?? ""}`)
		.digest("hex")
		.slice(0, SLUG_LENGTH);
}

export const assignDeclarationSlug: CollectionAfterChangeHook = async ({
	doc,
	operation,
	req,
}) => {
	if (operation !== "create") return doc;

	const slug = declarationSlug(Number(doc.id), doc.name);
	await req.payload.db.updateOne({
		collection: "declarations",
		id: doc.id,
		data: { slug },
		req,
	});
	return { ...doc, slug };
};

export const keepDeclarationSlug: CollectionBeforeChangeHook = ({
	data,
	operation,
	originalDoc,
}) =>
	operation === "update" && originalDoc?.slug
		? { ...data, slug: originalDoc.slug }
		: data;
