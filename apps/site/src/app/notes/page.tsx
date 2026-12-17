import type { Metadata } from "next";
import EditorialPage from "~/components/rgaa/EditorialPage";

const TITLE = "Notes de révision du RGAA 4.1.2 vers 5.0";

export const metadata: Metadata = { title: TITLE };

export default function ReleaseNotesPage() {
	return (
		<EditorialPage
			page="notes-de-version"
			breadcrumbCurrentPageLabel={TITLE}
			breadcrumbSegments={[
				{ label: "Ressources", linkProps: { href: "/ressources" } },
			]}
			title={TITLE}
			pictogram="catalog"
			withSidebar
		/>
	);
}
