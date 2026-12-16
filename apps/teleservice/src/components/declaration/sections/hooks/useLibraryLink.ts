import type { DeclarationChangeFn } from "~/components/declaration/sections/defineSection";
import { applySavedDeclaration } from "~/components/declaration/sections/applySavedDeclaration";
import { LIBRARY_KINDS } from "~/components/library/kinds";
import type { LibrarySectionKind } from "~/domain/declaration/sourceMode";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";

export type LibraryLink = {
	label: string;
	placeholder: string;
	items: { id: number; label: string; hint?: string }[];
	linkedParentId: number | null;
	onSelect: (id: number) => void;
	onUnlink: () => void;
};

type UseLibraryLinkArgs = {
	/** `null` for a Section without a Library: queries stay off, the link is inert. */
	kind: LibrarySectionKind | null;
	declaration: PopulatedDeclaration;
	onDeclarationChange: DeclarationChangeFn;
};

const INERT_LINK: LibraryLink = {
	label: "",
	placeholder: "",
	items: [],
	linkedParentId: null,
	onSelect: () => {},
	onUnlink: () => {},
};

/** Reads the group's `parent` id (depth 0 → a number; defensive for objects). */
function parentId(parent: unknown): number | null {
	if (typeof parent === "number") return parent;
	if (parent && typeof parent === "object" && "id" in parent) {
		return (parent as { id: number }).id;
	}
	return null;
}

export function useLibraryLink({
	kind,
	...args
}: UseLibraryLinkArgs): LibraryLink {
	const link = useKindLink(kind ?? "contact", kind !== null, args);
	return kind ? link : INERT_LINK;
}

function useKindLink<K extends LibrarySectionKind>(
	kind: K,
	enabled: boolean,
	{ declaration, onDeclarationChange }: Omit<UseLibraryLinkArgs, "kind">,
): LibraryLink {
	const libraryKind = LIBRARY_KINDS[kind];
	const { data = [] } = libraryKind.useList({ enabled });
	const actions = libraryKind.useLinkActions(
		applySavedDeclaration(onDeclarationChange),
	);

	return {
		label: libraryKind.link.label,
		placeholder: libraryKind.link.placeholder,
		items: data.map((item) => ({
			id: item.id,
			label: item.name,
			hint: libraryKind.link.hint(item),
		})),
		linkedParentId: parentId(declaration[kind]?.parent),
		onSelect: (id) =>
			actions.link({ parentId: id, declarationId: declaration.id }),
		// Detach keeps the mirrored content: re-save it as a custom copy.
		onUnlink: () => actions.detach(declaration),
	};
}
