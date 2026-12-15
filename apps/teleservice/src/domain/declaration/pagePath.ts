export type DeclarationPage = "publish" | "preview";

const PAGE_ROOT: Record<DeclarationPage, string> = {
	publish: "/declarations",
	preview: "/dashboard/declarations",
};

export const declarationPagePath = (
	declaration: { id: number; slug?: string | null },
	page: DeclarationPage,
) => `${PAGE_ROOT[page]}/${declaration.slug || declaration.id}/${page}`;
