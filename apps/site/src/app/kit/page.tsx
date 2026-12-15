import { fr } from "@codegouvfr/react-dsfr";
import type { Metadata } from "next";
import DownloadCard from "~/components/rgaa/DownloadCard";
import PageHero from "~/components/rgaa/PageHero";
import SectionSidebarList from "~/components/rgaa/SectionSidebarList";
import araLogo from "~/assets/ara-logo.svg";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";

export const metadata: Metadata = { title: "Kit d’audit" };

const TELESERVICE_URL = process.env.NEXT_PUBLIC_TELESERVICE_URL ?? "/";

const EVALUATION_URL =
	"/obligations/#evaluation-de-la-conformite-a-la-norme-de-reference";

// TODO: add download links
const SECTIONS = {
	grille: {
		id: "grille-d-audit",
		label: "Grille d’audit",
		downloads: [
			{
				label: "Grille d’audit - Référentiel web",
				detail: "Format ODS - 61,88 Ko",
				href: "#",
			},
			{
				label: "Grille d’audit - Référentiel application mobile",
				detail: "Format ODS - 61,88 Ko",
				href: "#",
			},
			{
				label: "Grille d’audit - Référentiel bureautique",
				detail: "Format ODS - 61,88 Ko",
				href: "#",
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
	declaration: {
		id: "declaration-d-accessibilite",
		label: "Déclaration d’accessibilité",
		downloads: [
			{
				label: "Déclaration d’accessibilité - Référentiel web",
				detail: "Format ODS - 61,88 Ko",
				href: "#",
			},
			{
				label: "Déclaration d’accessibilité - Référentiel application mobile",
				detail: "Format ODS - 61,88 Ko",
				href: "#",
			},
			{
				label: "Déclaration d’accessibilité - Référentiel bureautique",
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
				description={`La partie [« Évaluation de la conformité à la norme »](${EVALUATION_URL}) du RGAA contient les instructions pour mener à bien l’audit d’un site internet, intranet ou extranet (échantillonnage des pages, critères applicables, taux de conformité…).`}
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
					<div
						className={fr.cx("fr-col-12", "fr-col-md-8")}
						style={{
							display: "flex",
							flexDirection: "column",
							gap: fr.spacing("12v"),
						}}
					>
						<DownloadCard
							id={SECTIONS.grille.id}
							title={SECTIONS.grille.label}
							downloadProps={SECTIONS.grille.downloads}
							cardProps={{
								title: "Ara, l’outil d’audit RGAA de la DINUM",
								desc: "Ara permet aux auditeurs et auditrices de réaliser des audits RGAA de sites web, d’applications mobiles et de documents bureautiques. Il génère automatiquement le rapport d’audit et prérédige la déclaration d’accessibilité.",
								imageUrl: araLogo.src,
								imageAlt: "",
								linkProps: {
									href: "https://ara.numerique.gouv.fr",
									target: "_blank",
									rel: "noopener noreferrer",
									title:
										"Ara, l’outil d’audit RGAA de la DINUM, nouvelle fenêtre",
								},
								enlargeLink: true,
								iconId: "ri-external-link-line",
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
						<DownloadCard
							id={SECTIONS.declaration.id}
							title={SECTIONS.declaration.label}
							callOutProps={{
								title: "Votre service numérique relève du secteur public ?",
								description:
									"Tous les services publics numériques (services de l’État, collectivités territoriales et établissements publics) doivent déposer leur déclaration d’accessibilité via le téléservice.",
								buttonProps: {
									children: "Accéder au téléservice",
									linkProps: { href: TELESERVICE_URL },
								},
								iconId: "ri-error-warning-line",
							}}
							downloadProps={SECTIONS.declaration.downloads}
						/>
					</div>
				</div>
			</div>
		</>
	);
}
