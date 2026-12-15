import { fr } from "@codegouvfr/react-dsfr";
import type { Metadata } from "next";
import DownloadCard from "~/components/rgaa/DownloadCard";
import PageHero from "~/components/rgaa/PageHero";
import SectionSidebarList from "~/components/rgaa/SectionSidebarList";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";

export const metadata: Metadata = { title: "Kit d’audit" };

const TELESERVICE_URL = process.env.NEXT_PUBLIC_TELESERVICE_URL ?? "/";

// TODO: add link
const EVALUATION_URL = "#";

const SECTIONS = {
	grille: { id: "grille-d-audit", label: "Grille d’audit" },
	rapport: { id: "rapport-d-audit", label: "Rapport d’audit" },
	declaration: {
		id: "declaration-d-accessibilite",
		label: "Déclaration d’accessibilité",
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
							gap: fr.spacing("6v"),
						}}
					>
						<DownloadCard
							id={SECTIONS.grille.id}
							title={SECTIONS.grille.label}
							downloadProps={[
								{
									label: "Au format ODS",
									detail: "61,88 Ko",
									// TODO: add link
									href: "#",
								},
							]}
						/>
						<DownloadCard
							id={SECTIONS.rapport.id}
							title={SECTIONS.rapport.label}
							downloadProps={[
								{
									label: "Au format ODT",
									detail: "61,88 Ko",
									// TODO: add link
									href: "#",
								},
								{
									label: "Au format PDF",
									detail: "61,88 Ko",
									// TODO: add link
									href: "#",
								},
							]}
						/>
						<DownloadCard
							id={SECTIONS.declaration.id}
							title={SECTIONS.declaration.label}
							callOutProps={{
								title: "Vous êtes un service public ?",
								description:
									"Tous les services publics numériques publics doivent déposer via le téléservice.",
								buttonProps: {
									children: "Accéder au téléservice",
									linkProps: { href: TELESERVICE_URL },
								},
								iconId: "ri-error-warning-line",
							}}
							downloadProps={[
								{
									label: "Au format ODT",
									detail: "61,88 Ko",
									// TODO: add link
									href: "#",
								},
								{
									label: "Au format PDF",
									detail: "61,88 Ko",
									// TODO: add link
									href: "#",
								},
								{
									label: "Au format HTML",
									detail: "61,88 Ko",
									// TODO: add link
									href: "#",
								},
							]}
						/>
					</div>
				</div>
			</div>
		</>
	);
}
