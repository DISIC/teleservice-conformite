import { fr } from "@codegouvfr/react-dsfr";
import type { Metadata } from "next";
import DownloadCard from "~/components/rgaa/DownloadCard";
import PageHero from "~/components/rgaa/PageHero";
import SectionSidebarList from "~/components/rgaa/SectionSidebarList";
import Stack from "~/components/rgaa/Stack";
import araLogo from "~/assets/ara-logo.svg";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";

export const metadata: Metadata = { title: "Kit d’audit" };

const SECTIONS = {
	grille: {
		id: "grille-d-audit",
		label: "Grille d’audit",
	},
	rapport: {
		id: "rapport-d-audit",
		label: "Rapport d’audit",
	},
};

export default function TemplatesPage() {
	return (
		<>
			<StartDsfrOnHydration />
			<PageHero
				breadcrumbCurrentPageLabel="Kit d’audit"
				breadcrumbSegments={[
					{ label: "Ressources", linkProps: { href: "/ressources" } },
				]}
				title="Kit d’audit"
				pictogram="coding"
				backgroundColor={fr.colors.decisions.background.alt.blueEcume.default}
				ellipseColor={
					fr.colors.decisions.background.actionLow.blueEcume.default
				}
			/>
			<div className={fr.cx("fr-container", "fr-my-10v")}>
				<div className={fr.cx("fr-grid-row", "fr-grid-row--gutters")}>
					<div className={fr.cx("fr-col-12", "fr-col-md-4")}>
						<SectionSidebarList sections={Object.values(SECTIONS)} />
					</div>
					<Stack gap="12v" className={fr.cx("fr-col-12", "fr-col-md-8")}>
						<DownloadCard
							id={SECTIONS.grille.id}
							title={SECTIONS.grille.label}
							notice="Les grilles d’audit seront bientôt disponibles."
							cardProps={{
								title: "Ara, l’outil d’audit RGAA de la DITSP",
								desc: "Ara permet aux auditeurs et auditrices de réaliser des audits RGAA de sites web, d’applications mobiles et de documents bureautiques. Il génère automatiquement le rapport d’audit et prérédige la déclaration d’accessibilité.",
								imageUrl: araLogo.src,
								imageAlt: "",
								linkProps: {
									href: "https://ara.numerique.gouv.fr",
									target: "_blank",
									rel: "noopener noreferrer",
									title:
										"Ara, l’outil d’audit RGAA de la DITSP, nouvelle fenêtre",
								},
								enlargeLink: true,
								horizontal: true,
								titleAs: "h3",
								background: true,
								border: true,
							}}
						/>
						<div>
							<h2 id={SECTIONS.rapport.id} className={fr.cx("fr-h4")}>
								{SECTIONS.rapport.label}
							</h2>
							<p>Bientôt disponible</p>
						</div>
					</Stack>
				</div>
			</div>
		</>
	);
}
