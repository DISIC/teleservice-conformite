import { fr } from "@codegouvfr/react-dsfr";
import type { Metadata } from "next";
import DownloadCard from "~/components/rgaa/DownloadCard";
import PageHero from "~/components/rgaa/PageHero";
import SectionSidebarList from "~/components/rgaa/SectionSidebarList";
import Stack from "~/components/rgaa/Stack";
import araLogo from "~/assets/ara-logo.svg";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";

export const metadata: Metadata = { title: "Kit d’audit" };

const docUrl = (file: string) => `/docs/${file}`;

// TODO: add download links
const SECTIONS = {
	grille: {
		id: "grille-d-audit",
		label: "Grille d’audit",
		downloads: [
			{
				label: "Grille d’audit",
				detail: "Format ODS - 261,58 Ko",
				href: docUrl("rgaa5.modele-de-grille-d-audit.ods"),
			},
		],
	},
	rapport: {
		id: "rapport-d-audit",
		label: "Rapport d’audit",
		downloads: [
			{
				label: "Rapport d’audit - Référentiel web",
				detail: "Format ODS - 61,88 Ko",
				href: "#",
			},
			{
				label: "Rapport d’audit - Référentiel application mobile",
				detail: "Format ODS - 61,88 Ko",
				href: "#",
			},
			{
				label: "Rapport d’audit - Référentiel bureautique",
				detail: "Format ODS - 61,88 Ko",
				href: "#",
			},
		],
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
							downloadProps={SECTIONS.grille.downloads}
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
						<DownloadCard
							id={SECTIONS.rapport.id}
							title={SECTIONS.rapport.label}
							downloadProps={SECTIONS.rapport.downloads}
						/>
					</Stack>
				</div>
			</div>
		</>
	);
}
