import { fr } from "@codegouvfr/react-dsfr";
import Badge from "@codegouvfr/react-dsfr/Badge";
import { headerFooterDisplayItem } from "@codegouvfr/react-dsfr/Display";
import { Footer } from "@codegouvfr/react-dsfr/Footer";
import { SkipLinks } from "@codegouvfr/react-dsfr/SkipLinks";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { EmotionCacheProvider } from "~/components/EmotionCacheProvider";
import NewWindowLink from "~/components/rgaa/NewWindowLink";
import RgaaHeader from "~/components/rgaa/RgaaHeader";
import { DsfrProvider } from "~/dsfr-bootstrap";
import { HEADER_NAVIGATION } from "~/lib/navigation";
import {
	DsfrHead,
	getHtmlAttributes,
} from "~/dsfr-bootstrap/server-only-index";

const RGAA4_URL = "https://accessibilite.numerique.gouv.fr/";

export const metadata: Metadata = {
	title: { default: "RGAA 5", template: "%s - RGAA5" },
	description:
		"Référentiel général d’amélioration de l’accessibilité, version 5",
};

export default function RootLayout({ children }: { children: ReactNode }) {
	const lang = "fr";

	return (
		<html lang={lang} {...getHtmlAttributes({ lang })}>
			<head>
				<DsfrHead
					preloadFonts={[
						"Marianne-Regular",
						"Marianne-Medium",
						"Marianne-Bold",
					]}
				/>
			</head>
			<body
				style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
			>
				<EmotionCacheProvider>
					<DsfrProvider lang={lang}>
						<SkipLinks
							links={[
								{ anchor: "#contenu", label: "Contenu" },
								{ anchor: "#footer", label: "Pied de page" },
							]}
						/>
						<RgaaHeader navigation={HEADER_NAVIGATION} />
						<main
							id="contenu"
							style={{ flex: 1, display: "flex", flexDirection: "column" }}
						>
							{children}
						</main>
						<Footer
							id="footer"
							brandTop={
								<>
									RÉPUBLIQUE
									<br />
									FRANÇAISE
								</>
							}
							homeLinkProps={{
								href: "/",
								title: "République française, Accueil RGAA - Version 5",
							}}
							contentDescription={
								<>
									<span
										className={fr.cx("fr-mb-1w")}
										style={{ display: "block" }}
									>
										<Badge as="span" noIcon small severity="info">
											BETA
										</Badge>
									</span>
									<span style={{ display: "block" }}>
										La version 5 du RGAA est en version beta et n’est pas encore
										applicable.
									</span>
									<NewWindowLink
										href={RGAA4_URL}
										style={{
											color:
												fr.colors.decisions.text.actionHigh.blueFrance.default,
										}}
									>
										Voir la version en vigueur
									</NewWindowLink>
								</>
							}
							accessibility="non compliant"
							accessibilityLinkProps={{ href: "/accessibilite" }}
							bottomItems={[headerFooterDisplayItem]}
						/>
					</DsfrProvider>
				</EmotionCacheProvider>
			</body>
		</html>
	);
}
