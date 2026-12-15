import type { Metadata } from "next";
import EditorialPage from "~/components/rgaa/EditorialPage";

export const metadata: Metadata = { title: "Annexes" };

export default function AnnexesPage() {
	return (
		<EditorialPage
			page="annexes"
			breadcrumbCurrentPageLabel="Annexes"
			breadcrumbSegments={[
				{ label: "Ressources", linkProps: { href: "/ressources" } },
			]}
			title="Annexes"
			pictogram="archive"
			withSidebar
		/>
	);
}
