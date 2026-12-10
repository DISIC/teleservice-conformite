import type { Metadata } from "next";
import EditorialPage from "~/components/rgaa/EditorialPage";

export const metadata: Metadata = { title: "Documents de référence" };

export default function DocumentsDeReferencePage() {
	return (
		<EditorialPage
			page="documents-de-reference"
			breadcrumbCurrentPageLabel="Documents de référence"
			breadcrumbSegments={[
				{ label: "Ressources", linkProps: { href: "/ressources" } },
			]}
			title="Documents de référence"
			description="Le RGAA a été établi en utilisant un certain nombre de références et de sources documentaires."
			pictogram="catalog"
		/>
	);
}
