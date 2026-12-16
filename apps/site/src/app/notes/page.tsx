import { fr } from "@codegouvfr/react-dsfr";
import CallOut from "@codegouvfr/react-dsfr/CallOut";
import type { Metadata } from "next";
import PageHero from "~/components/rgaa/PageHero";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";

const TITLE = "Notes de révision du RGAA 4.1.2 vers 5.0";

export const metadata: Metadata = { title: TITLE };

export default function ReleaseNotesPage() {
	return (
		<>
			<StartDsfrOnHydration />
			<PageHero
				breadcrumbCurrentPageLabel={TITLE}
				breadcrumbSegments={[
					{ label: "Ressources", linkProps: { href: "/ressources" } },
				]}
				title={TITLE}
				pictogram="catalog"
				backgroundColor={fr.colors.decisions.background.alt.blueEcume.default}
				ellipseColor={
					fr.colors.decisions.background.actionLow.blueEcume.default
				}
			/>
			<div className={fr.cx("fr-container", "fr-my-8w")}>
				<div className={fr.cx("fr-grid-row", "fr-grid-row--center")}>
					<div className={fr.cx("fr-col-12", "fr-col-md-10", "fr-col-lg-8")}>
						<CallOut
							iconId="ri-information-line"
							title="Bientôt disponible"
							titleAs="h2"
						>
							{null}
						</CallOut>
					</div>
				</div>
			</div>
		</>
	);
}
