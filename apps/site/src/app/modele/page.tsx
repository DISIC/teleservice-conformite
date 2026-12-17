import type { Metadata } from "next";
import DownloadCard from "~/components/rgaa/DownloadCard";
import EditorialPage from "~/components/rgaa/EditorialPage";

const TITLE = "Modèle de document";

export const metadata: Metadata = { title: TITLE };

const docUrl = (file: string) => `/docs/${file}`;

const DOWNLOADS = [
	{
		id: "declaration-d-accessibilite",
		label: "Modèle de déclaration d’accessibilité",
		downloads: [
			{
				label: "Déclaration d’accessibilité - Référentiel web",
				detail: "Format ODT - 4,59 Ko",
				href: docUrl("Declaration-d-accessibilite-Referentiel-web.odt"),
			},
			{
				label: "Déclaration d’accessibilité - Référentiel application mobile",
				detail: "Format ODT - 4,58 Ko",
				href: docUrl(
					"Declaration-d-accessibilite-Referentiel-application-mobile.odt",
				),
			},
			{
				label: "Déclaration d’accessibilité - Référentiel logiciel/progiciel",
				detail: "Format ODT - 4,60 Ko",
				href: docUrl(
					"Declaration-d-accessibilite-Referentiel-logiciel-progiciel.odt",
				),
			},
			{
				label:
					"Déclaration d’accessibilité - Référentiel mobilier urbain numérique",
				detail: "Format ODT - 4,59 Ko",
				href: docUrl(
					"Declaration-d-accessibilite-Referentiel-mobilier-urbain-numerique.odt",
				),
			},
		],
	},
	{
		id: "schema-pluriannuel",
		label: "Modèle de schéma pluriannuel",
		downloads: [
			{
				label: "Schéma pluriannuel",
				detail: "Format ODT - 4,23 Ko",
				href: docUrl("Schema-pluriannuel-d-accessibilite.odt"),
			},
		],
	},
];

export default function ModelePage() {
	return (
		<EditorialPage
			page="annexes"
			breadcrumbCurrentPageLabel={TITLE}
			breadcrumbSegments={[
				{ label: "Ressources", linkProps: { href: "/ressources" } },
			]}
			title={TITLE}
			pictogram="archive"
			withSidebar
			leadingSections={DOWNLOADS.map(({ id, label, downloads }) => ({
				id,
				label,
				content: (
					<DownloadCard
						id={id}
						title={label}
						downloadProps={downloads}
						titleClassName=""
					/>
				),
			}))}
		/>
	);
}
