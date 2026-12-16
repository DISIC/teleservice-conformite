import type { Metadata } from "next";
import EditorialPage from "~/components/rgaa/EditorialPage";

export const metadata: Metadata = { title: "Environnement de test" };

export default function EnvironnementPage() {
	return (
		<EditorialPage
			page="environnement-de-test"
			breadcrumbCurrentPageLabel="Environnement de test"
			breadcrumbSegments={[
				{ label: "Méthode technique", linkProps: { href: "/methode" } },
			]}
			title="Environnement de test"
			pictogram="coding"
			withSidebar
		/>
	);
}
