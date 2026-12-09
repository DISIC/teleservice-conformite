import type { Metadata } from "next";
import MarkdownSections from "~/components/rgaa/MarkdownSections";
import PageHero from "~/components/rgaa/PageHero";
import SectionSidebarList from "~/components/rgaa/SectionSidebarList";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";
import { fr } from "@codegouvfr/react-dsfr";
import { readMarkdownPage, splitSections } from "~/lib/content";
import { getPageDescription } from "~/lib/navigation";

export const metadata: Metadata = { title: "Obligations légales" };

export default function LegalObligationsPage() {
	const content = readMarkdownPage("obligations-legales");
	const sections = splitSections(content);
	const headings = sections.map(({ id, label }) => ({ id, label }));

	return (
		<>
			<StartDsfrOnHydration />
			<PageHero
				breadcrumbCurrentPageLabel="Obligations légales"
				breadcrumbSegments={[]}
				title="Règles de mise en œuvre des obligations en matière d’accessibilité numérique"
				description={getPageDescription("/obligations")}
				pictogram="justice-scales"
				backgroundColor={fr.colors.decisions.background.alt.blueEcume.default}
				ellipseColor={
					fr.colors.decisions.background.actionLow.blueEcume.default
				}
			/>
			<div className={fr.cx("fr-container", "fr-my-8w")}>
				<div className={fr.cx("fr-grid-row", "fr-grid-row--gutters")}>
					<div className={fr.cx("fr-col-12", "fr-col-md-4")}>
						<SectionSidebarList sections={headings} />
					</div>
					<div className={fr.cx("fr-col-12", "fr-col-md-8")}>
						<MarkdownSections sections={sections} />
					</div>
				</div>
			</div>
		</>
	);
}
