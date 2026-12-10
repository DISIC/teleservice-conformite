import { fr } from "@codegouvfr/react-dsfr";
import Button from "@codegouvfr/react-dsfr/Button";
import type { Metadata } from "next";
import PageHero from "~/components/rgaa/PageHero";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";

export const metadata: Metadata = { title: "Page non trouvée" };

export default function NotFound() {
	return (
		<>
			<StartDsfrOnHydration />
			<PageHero
				title="Page non trouvée"
				badge="Erreur 404"
				description={
					<>
						La page que vous cherchez est introuvable.
						<br />
						Veuillez nous excuser pour la gêne occasionnée.
					</>
				}
				pictogram="warning"
				fillPage
				backgroundColor={fr.colors.decisions.background.alt.blueEcume.default}
				ellipseColor={
					fr.colors.decisions.background.actionLow.blueFrance.default
				}
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "flex-start",
						gap: fr.spacing("6v"),
					}}
				>
					<p className={fr.cx("fr-text--sm", "fr-mt-3v", "fr-mb-0")}>
						Si vous avez tapé l’adresse web dans le navigateur, vérifiez qu’elle
						est correcte. La page n’est peut-être plus disponible. Pour
						continuer votre visite vous pouvez consulter notre page d’accueil,
						ou retourner à la page précédente.
					</p>
					<Button
						iconId="fr-icon-home-4-line"
						iconPosition="left"
						linkProps={{ href: "/" }}
					>
						Aller à la page d’accueil
					</Button>
				</div>
			</PageHero>
		</>
	);
}
