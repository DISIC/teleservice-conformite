import { fr } from "@codegouvfr/react-dsfr";
import type { Metadata } from "next";
import MarkdownSections from "~/components/rgaa/MarkdownSections";
import PageHero from "~/components/rgaa/PageHero";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";
import { introduction, readMarkdownPage, splitSections } from "~/lib/content";

export const metadata: Metadata = { title: "Documents de référence" };

export default function DocumentsDeReferencePage() {
	const content = readMarkdownPage("documents-de-reference");
	const intro = introduction(content);
	const sections = splitSections(content);

	return (
		<>
			<StartDsfrOnHydration />
			<PageHero
				breadcrumbCurrentPageLabel="Documents de référence"
				breadcrumbSegments={[
					{ label: "Ressources", linkProps: { href: "/ressources" } },
				]}
				title="Documents de référence"
				description={intro}
				pictogram="catalog"
				backgroundColor={fr.colors.decisions.background.alt.blueEcume.default}
				ellipseColor={
					fr.colors.decisions.background.actionLow.blueEcume.default
				}
			/>
			<div className={fr.cx("fr-container", "fr-my-8w")}>
				<div className={fr.cx("fr-grid-row", "fr-grid-row--center")}>
					<div className={fr.cx("fr-col-12", "fr-col-md-10", "fr-col-lg-8")}>
						<MarkdownSections sections={sections} />
					</div>
				</div>
			</div>
		</>
	);
}
