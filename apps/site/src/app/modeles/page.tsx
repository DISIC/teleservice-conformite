import type { Metadata } from "next";
import EditorialPage from "~/components/rgaa/EditorialPage";

const TITLE = "Modèle de document";

export const metadata: Metadata = { title: TITLE };

export default function ModelesPage() {
	return (
		<EditorialPage
			page="annexes"
			breadcrumbCurrentPageLabel={TITLE}
			breadcrumbSegments={[
				{ label: "Ressources", linkProps: { href: "/ressources" } },
			]}
			title={TITLE}
			pictogram="archive"
			withSidebar
		/>
	);
}
