import type { Metadata } from "next";
import EditorialPage from "~/components/rgaa/EditorialPage";
import { getPageDescription } from "~/lib/navigation";

export const metadata: Metadata = { title: "Environnement de test" };

export default function EnvironnementPage() {
	return (
		<EditorialPage
			page="environnement-de-test"
			breadcrumbCurrentPageLabel="Environnement de test"
			title="Environnement de test"
			description={getPageDescription("/environnement")}
			pictogram="coding"
			withSidebar
		/>
	);
}
