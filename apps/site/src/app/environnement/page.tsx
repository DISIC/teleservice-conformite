import { fr } from "@codegouvfr/react-dsfr";
import type { Metadata } from "next";
import { renderMarkdownPage } from "~/components/rgaa/helpers/markdown";
import MarkdownSections from "~/components/rgaa/MarkdownSections";
import PageHero from "~/components/rgaa/PageHero";
import SectionSidebarList from "~/components/rgaa/SectionSidebarList";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";
import { introduction, readMarkdownPage, splitSections } from "~/lib/content";
import { getPageDescription } from "~/lib/navigation";

export const metadata: Metadata = { title: "Environnement de test" };

export default function EnvironnementPage() {
	const content = readMarkdownPage("environnement-de-test");
	const intro = introduction(content);
	const sections = splitSections(content);
	const headings = sections.map(({ id, label }) => ({ id, label }));

	return (
		<>
			<StartDsfrOnHydration />
			<PageHero
				breadcrumbCurrentPageLabel="Environnement de test"
				breadcrumbSegments={[]}
				title="Environnement de test"
				description={getPageDescription("/environnement")}
				pictogram="coding"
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
						{intro && (
							<div className={fr.cx("fr-mb-6w")}>
								{renderMarkdownPage(intro)}
							</div>
						)}
						<MarkdownSections sections={sections} />
					</div>
				</div>
			</div>
		</>
	);
}
