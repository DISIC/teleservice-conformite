import { fr } from "@codegouvfr/react-dsfr";
import Alert from "@codegouvfr/react-dsfr/Alert";
import Button from "@codegouvfr/react-dsfr/Button";
import type { ReactNode } from "react";
import ContributionBlock from "~/components/home/ContributionBlock";
import HighlightTiles, {
	type Highlight,
} from "~/components/home/HighlightTiles";
import ReferentielCards, {
	type ReferentielCard,
} from "~/components/home/ReferentielCards";
import { newWindowLinkProps } from "~/components/rgaa/helpers/markdown";
import PageHero from "~/components/rgaa/PageHero";
import { getReferentielStyle } from "~/components/rgaa/referentiels";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";
import { getAllReferentiels } from "~/lib/rgaa-data";

const RGAA4_URL = "https://accessibilite.numerique.gouv.fr";
const TELESERVICE_URL = process.env.NEXT_PUBLIC_TELESERVICE_URL ?? "/";
const WCAG_URL = "https://www.w3.org/WAI/standards-guidelines/wcag/fr";

const HIGHLIGHTS: Highlight[] = [
	{
		title: "Prendre en compte l’accessibilité sur tous les supports",
		body: (
			<p>
				Le RGAA 5 permet d’évaluer la conformité d’un service, que l’on parle de
				web, d’application mobile ou de document bureautique.
			</p>
		),
	},
	{
		title: "S’aligner sur les dernières normes internationales",
		body: (
			<>
				<p>
					Le RGAA 5 intègre 23 nouveaux critères pour prendre en compte les WCAG
					2.2 et la norme européenne EN 301 549 v4.1.1.
				</p>
				<p>
					L’ensemble des critères et des tests a été actualisé, simplifié et
					réorganisé.
				</p>
			</>
		),
	},
	{
		title: "Renforcer l’exigence des niveaux de conformité",
		body: (
			<>
				<p>
					La présence d’un seul point bloquant entraîne automatiquement la
					mention « non conforme », quel que soit le taux de conformité.
				</p>
				<p>
					Cela permet d’inciter à la correction prioritaire des points
					bloquants.
				</p>
			</>
		),
	},
];

const CARD_DESCRIPTIONS: Record<ReferentielCard["id"], ReactNode> = {
	web: "129 critères pour évaluer les services numériques utilisables à l’aide d’un navigateur web : site internet, intranet et extranet.",
	mobile:
		"109 critères pour évaluer les applications mobiles natives installées sur mobile ou tablette.",
	bureautique: (
		<>
			51 critères pour évaluer les documents bureautiques : formats DOC, DOCX,
			ODT et PDF.
			<br />
			Les formulaires PDF ne sont pas pris en compte.
		</>
	),
};

export default function HomePage() {
	const referentiels = getAllReferentiels();

	return (
		<>
			<StartDsfrOnHydration />
			<PageHero
				title="Rendre les sites et services numériques accessibles à tout le monde"
				description="Pour faciliter la mise en accessibilité des sites et services numériques, la [direction interministérielle du numérique](https://www.numerique.gouv.fr/) (DINUM) édite le référentiel général d’amélioration de l’accessibilité, dont voici la cinquième version."
				pictogram="accessibility"
				linkButtons={referentiels.map(({ id, title }) => {
					const { iconId, href } = getReferentielStyle(id);
					return { id, title, iconId, href };
				})}
				backgroundColor={fr.colors.decisions.background.alt.blueEcume.default}
				ellipseColor={
					fr.colors.decisions.background.actionLow.blueFrance.default
				}
			/>
			<div className={fr.cx("fr-container", "fr-py-9w")}>
				<HighlightTiles highlights={HIGHLIGHTS} />
				<Alert
					className={fr.cx("fr-mt-6w")}
					severity="info"
					title="Version bêta"
					as="h2"
					description={
						<>
							La version 5 du RGAA n’est pas encore applicable.{" "}
							<a
								href={RGAA4_URL}
								{...newWindowLinkProps("Voir la version en vigueur")}
							>
								Voir la version en vigueur
							</a>
						</>
					}
				/>
			</div>

			<section
				className={fr.cx("fr-py-8w")}
				style={{
					backgroundColor:
						fr.colors.decisions.background.alt.blueFrance.default,
				}}
			>
				<div className={fr.cx("fr-container")}>
					<h2 className={fr.cx("fr-mb-6w")} style={{ textAlign: "center" }}>
						3 référentiels pour tester la conformité
					</h2>
					<ReferentielCards
						referentiels={referentiels.map(({ id, title }) => ({
							id,
							title,
							description: CARD_DESCRIPTIONS[id],
						}))}
					/>
				</div>
			</section>

			<section className={fr.cx("fr-container", "fr-py-7w")}>
				<div className={fr.cx("fr-grid-row", "fr-grid-row--center")}>
					<div className={fr.cx("fr-col-12", "fr-col-md-8")}>
						<h2 className={fr.cx("fr-mb-6v")} style={{ textAlign: "center" }}>
							RGAA 5 : qu’est-ce qui change ?
						</h2>
						<p className={fr.cx("fr-text--lg")}>
							Les évolutions apportées à la nouvelle version du RGAA portent
							principalement sur :
						</p>
						<ol className={fr.cx("fr-text--lg")}>
							<li>
								<strong>Les obligations légales</strong> :
								<ul>
									<li>
										Désignation de l’Autorité de régulation de la communication
										audiovisuelle et numérique (Arcom) comme autorité de
										contrôle ;
									</li>
									<li>
										Mise en place d’un{" "}
										<a href={TELESERVICE_URL}>
											téléservice de dépôt et de publication
										</a>{" "}
										des déclarations d’accessibilité.
									</li>
								</ul>
							</li>
							<li>
								<strong>La méthode technique de contrôle</strong> :
								<ul>
									<li>
										Définition de critères techniques et tests pour les
										applications mobiles et les documents bureautiques ;
									</li>
									<li>
										Intégration de la version 2.2 des WCAG, les{" "}
										<a
											href={WCAG_URL}
											target="_blank"
											rel="noopener noreferrer"
											title="recommandations internationales pour des contenus web accessibles - nouvelle fenêtre"
										>
											recommandations internationales pour des contenus web
											accessibles
										</a>{" "}
										;
									</li>
									<li>Reformulation et simplification des critères.</li>
								</ul>
							</li>
						</ol>
						<Button
							priority="secondary"
							size="large"
							iconId="fr-icon-arrow-right-line"
							iconPosition="right"
							linkProps={{ href: "/notes" }}
						>
							Voir les notes de révision
						</Button>
					</div>
				</div>
			</section>

			<div className={fr.cx("fr-container", "fr-py-9w")}>
				<ContributionBlock />
			</div>
		</>
	);
}
