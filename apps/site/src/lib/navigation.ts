import { getReferentielStyle } from "~/components/rgaa/referentiels";
import { getAllReferentiels } from "~/lib/rgaa-data";

export type NavItem = { text: string; href: string };
export type NavLink = NavItem & { description?: string };
export type NavEntry<Link extends NavItem = NavLink> =
	| Link
	| { text: string; links: Link[] };

const PLACEHOLDER_DESCRIPTION =
	"Ici un texte décrivant le fait que le RGAA s’appuie désormais sur 3 référentiels  Lorem ipsum dolor sit amet, consectetuer adipiscing elit. Aenean commodo ligula eget dolor. Aenean massa. ";

export const METHODE_LINKS: NavLink[] = [
	...getAllReferentiels().map(({ id, title, description }) => ({
		text: title,
		href: getReferentielStyle(id).href,
		description,
	})),
	{
		text: "Glossaire",
		href: "/glossaire",
		description:
			"Tous les termes du glossaire du référentiel général d'amélioration de l'accessibilité.",
	},
	{
		text: "Environnement de test",
		href: "/environnement",
		description: PLACEHOLDER_DESCRIPTION,
	},
];

export const RESSOURCES_LINKS: NavLink[] = [
	{
		text: "Documents de référence",
		href: "/ressources/reference",
		description:
			"Le RGAA a été établi en utilisant un certain nombre de références et de sources documentaires.",
	},
	{
		text: "Ara - Outil d’audit d’accessibilité",
		href: "/ara",
		description:
			"Ara est l’outil développé par la direction interministérielle du numérique (DINUM) pour réaliser des audits de conformité au Référentiel Général d’Amélioration de l’Accessibilité (RGAA).",
	},
	{
		text: "Kit d’audit",
		href: "/kit",
		description:
			"La partie «Évaluation de la conformité à la norme» du RGAA contient les instructions pour mener à bien l’audit d’un site internet, intranet ou extranet (échantillonnage des pages, critères applicables, taux de conformité…). Voici en complément, des modèles de documents pour réaliser un audit.",
	},
	{
		text: "Annexes",
		href: "/annexes",
	},
	{
		text: "Note de révision du RGAA 4.12 vers le RGAA 5",
		href: "/notes",
		description:
			"Cette édition comporte les apportés à la version 5 du Référentiel général d’amélioration de l’accessibilité (RGAA). Ils n’invalident pas les audits déjà réalisés.",
	},
];

export const NAVIGATION: NavEntry[] = [
	{ text: "Accueil", href: "/" },
	{
		text: "Obligations légales",
		href: "/obligations",
		description:
			"L’**accessibilité numérique** consiste à rendre les contenus et services numériques **compréhensibles** et **utilisables** par les personnes en situation de handicap.",
	},
	{ text: "Méthode technique", links: METHODE_LINKS },
	{ text: "Ressources", links: RESSOURCES_LINKS },
];

const toNavItem = ({ text, href }: NavLink): NavItem => ({ text, href });

export const HEADER_NAVIGATION: NavEntry<NavItem>[] = NAVIGATION.map((entry) =>
	"links" in entry
		? { text: entry.text, links: entry.links.map(toNavItem) }
		: toNavItem(entry),
);

export function getPageDescription(href: string): string | undefined {
	const link = NAVIGATION.flatMap((entry) =>
		"links" in entry ? entry.links : [entry],
	).find((link) => link.href === href);
	if (!link) throw new Error(`No navigation entry for ${href}`);
	return link.description;
}
