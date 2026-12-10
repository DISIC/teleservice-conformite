import type { Metadata } from "next";
import EditorialPage from "~/components/rgaa/EditorialPage";
import { getPageDescription } from "~/lib/navigation";

export const metadata: Metadata = { title: "Obligations légales" };

export default function LegalObligationsPage() {
	return (
		<EditorialPage
			page="obligations-legales"
			breadcrumbCurrentPageLabel="Obligations légales"
			title="Règles de mise en œuvre des obligations en matière d’accessibilité numérique"
			description={getPageDescription("/obligations")}
			pictogram="justice-scales"
			withSidebar
		/>
	);
}
