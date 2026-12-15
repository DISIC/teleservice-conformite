import { createHash } from "node:crypto";
import type {
	CollectionAfterChangeHook,
	CollectionBeforeChangeHook,
} from "payload";

const HASH_LENGTH = 16;

export function declarationHash(id: number, name: string | null | undefined) {
	return createHash("sha256")
		.update(`${id}:${name ?? ""}`)
		.digest("hex")
		.slice(0, HASH_LENGTH);
}

export const assignDeclarationHash: CollectionAfterChangeHook = async ({
	doc,
	operation,
	req,
}) => {
	if (operation !== "create") return doc;

	const hash = declarationHash(Number(doc.id), doc.name);
	await req.payload.db.updateOne({
		collection: "declarations",
		id: doc.id,
		data: { hash },
		req,
	});
	return { ...doc, hash };
};

/** Set once at creation: a rename or a restored version must not break a published link. */
export const keepDeclarationHash: CollectionBeforeChangeHook = ({
	data,
	operation,
	originalDoc,
}) =>
	operation === "update" && originalDoc?.hash
		? { ...data, hash: originalDoc.hash }
		: data;
