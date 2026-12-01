import { fr } from "@codegouvfr/react-dsfr";
import Badge from "@codegouvfr/react-dsfr/Badge";
import { headerFooterDisplayItem } from "@codegouvfr/react-dsfr/Display";
import { Footer } from "@codegouvfr/react-dsfr/Footer";
import { Header, type HeaderProps } from "@codegouvfr/react-dsfr/Header";
import { Notice } from "@codegouvfr/react-dsfr/Notice";
import { createNextDsfrIntegrationApi } from "@codegouvfr/react-dsfr/next-pagesdir";
import { SkipLinks } from "@codegouvfr/react-dsfr/SkipLinks";
import NextApp, { type AppContext, type AppProps } from "next/app";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useMemo } from "react";
import { tss } from "tss-react";
import { createEmotionSsrAdvancedApproach } from "tss-react/next/pagesDir";

import type { PageWithHeader } from "~/components/layout/pageHeader";
import "~/styles/fields.css";
import "~/styles/keyframes.css";
import { api } from "~/lib/api";
import { useIsAuthenticated } from "~/hooks/useIsAuthenticated";
import { authClient } from "~/lib/auth-client";
import { newTabLinkProps } from "~/lib/newTabLink";
import { SERVICE_NAME } from "~/lib/serviceName";

declare module "@codegouvfr/react-dsfr/next-pagesdir" {
	interface RegisterLink {
		Link: typeof Link;
	}
}

const { augmentDocumentWithEmotionCache, withAppEmotionCache } =
	createEmotionSsrAdvancedApproach({ key: "css" });

const { withDsfr, dsfrDocumentApi } = createNextDsfrIntegrationApi({
	defaultColorScheme: "system",
	Link,
	preloadFonts: ["Marianne-Regular", "Marianne-Medium", "Marianne-Bold"],
});

export { augmentDocumentWithEmotionCache, dsfrDocumentApi };

// Distinct from the deposit success JDMA button so the two feedback channels stay separable.
const FEEDBACK_FORM_URL =
	"https://jedonnemonavis.numerique.gouv.fr/Demarches/avis/2610?button=5140";

const NAVIGATION = [
	{ text: "Accueil", href: "/" },
	{ text: "Mes déclarations", href: "/dashboard/declarations" },
	{ text: "Mes points de contacts accessibilité", href: "/dashboard/contacts" },
	{
		text: "Mes schémas pluriannuels et plans d’actions",
		href: "/dashboard/schemas",
	},
	{
		text: "Toutes les déclarations de l’organisation",
		href: "/dashboard/organisation",
	},
];

// better-auth's session cookie is httpOnly: only the server can tell, before the
// client session resolves, whether to render the authenticated header.
const SESSION_COOKIE = /(?:^|;\s*)(?:__Secure-)?better-auth\.session_token=/;

const getActiveHref = (pathname: string) =>
	NAVIGATION.map((item) => item.href)
		.filter((href) => pathname === href || pathname.startsWith(`${href}/`))
		.sort((a, b) => b.length - a.length)[0];

function App({ Component, pageProps: allPageProps }: AppProps) {
	const { hasSessionCookie, ...pageProps } = allPageProps as {
		hasSessionCookie?: boolean;
	};
	const router = useRouter();
	const { classes } = useStyles();
	const isAuthenticated = useIsAuthenticated(hasSessionCookie);

	const quickAccessItems = useMemo<HeaderProps.QuickAccessItem[]>(() => {
		if (!isAuthenticated) {
			return [
				{
					iconId: "fr-icon-account-line",
					text: "Se connecter",
					linkProps: {
						href: "/connexion",
						className: fr.cx("fr-btn--tertiary"),
					},
				},
			];
		}

		return [
			{
				iconId: "fr-icon-logout-box-r-line",
				text: "Déconnexion",
				buttonProps: {
					priority: "tertiary",
					onClick: async () => {
						await authClient.signOut({
							fetchOptions: { onSuccess: () => router.reload() },
						});
					},
					className: fr.cx("fr-btn--tertiary"),
				},
			},
		];
	}, [isAuthenticated]);

	const activeHref = getActiveHref(router.pathname);
	const navigation = useMemo(
		() =>
			isAuthenticated
				? NAVIGATION.map((item) => ({
						text: item.text,
						isActive: item.href === activeHref,
						linkProps: { href: item.href },
					}))
				: undefined,
		[isAuthenticated, activeHref],
	);

	const page = Component as PageWithHeader<typeof pageProps>;
	const pageHeader = page.renderHeader?.(pageProps);
	const pageFooter = page.renderFooter?.(pageProps);

	const showFeedbackNotice = !pageHeader && isAuthenticated;

	return (
		<>
			<Head>
				<title>{SERVICE_NAME}</title>
			</Head>
			<div className={classes.mainContainer}>
				<SkipLinks
					links={[
						{
							anchor: "#contenu",
							label: "Contenu",
						},
						{
							anchor: "#footer",
							label: "Pied de page",
						},
					]}
				/>
				{pageHeader ?? (
					<Header
						classes={{
							root: showFeedbackNotice ? classes.flatHeader : undefined,
						}}
						brandTop={
							<>
								RÉPUBLIQUE
								<br />
								FRANÇAISE
							</>
						}
						homeLinkProps={{
							href: "/",
							title: `Accueil ${SERVICE_NAME}, Beta`,
						}}
						quickAccessItems={quickAccessItems}
						navigation={navigation}
						serviceTitle={
							<>
								{SERVICE_NAME}{" "}
								<Badge as="span" noIcon small severity="info">
									BETA
								</Badge>
							</>
						}
						serviceTagline="Publiez et centralisez vos déclarations d’accessibilité conformément aux exigences légales."
					/>
				)}
				{showFeedbackNotice && (
					<Notice
						isClosable
						title="Vos avis sont précieux !"
						description="N’hésitez pas à nous faire part de vos retours depuis ce"
						link={{
							text: "court formulaire",
							linkProps: {
								href: FEEDBACK_FORM_URL,
								...newTabLinkProps("Court formulaire de retour"),
							},
						}}
					/>
				)}
				<main id="contenu" className={classes.main} style={{ flex: 1 }}>
					<Component {...pageProps} hasSessionCookie={hasSessionCookie} />
				</main>
				{pageFooter ?? (
					<Footer
						id="footer"
						homeLinkProps={{
							href: "/",
							title: `République française, Accueil ${SERVICE_NAME}`,
						}}
						accessibility="non compliant"
						contentDescription="Le téléservice de déclaration d’accessibilité numérique est porté par la direction interministérielle du numérique."
						bottomItems={[headerFooterDisplayItem]}
					/>
				)}
			</div>
		</>
	);
}

App.getInitialProps = async (appContext: AppContext) => {
	const initialProps = await NextApp.getInitialProps(appContext);
	const cookie = appContext.ctx.req?.headers.cookie;
	if (cookie === undefined) return initialProps;
	return {
		...initialProps,
		pageProps: {
			...initialProps.pageProps,
			hasSessionCookie: SESSION_COOKIE.test(cookie),
		},
	};
};

const useStyles = tss.withName({ App }).create({
	mainContainer: {
		minHeight: "100vh",
		display: "flex",
		flexDirection: "column",
	},
	// The feedback notice sits flush under the header, so the header drops its shadow.
	flatHeader: {
		filter: "none!important",
	},
	main: {
		display: "flex",
		width: "100%",
		flexDirection: "column",
	},
});

export default withDsfr(api.withTRPC(withAppEmotionCache(App)));
