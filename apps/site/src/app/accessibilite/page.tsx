import { fr } from "@codegouvfr/react-dsfr";
import Breadcrumb from "@codegouvfr/react-dsfr/Breadcrumb";
import type { Metadata } from "next";
import { Fragment } from "react";
import { renderMarkdown } from "~/components/rgaa/helpers/markdown";
import MarkdownFlow from "~/components/rgaa/MarkdownFlow";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";
import { introduction, readMarkdownPage, splitSections } from "~/lib/content";

const TITLE = "Accessibilité";

export const metadata: Metadata = {
	title: { absolute: "Accessibilité - RGAA" },
};

export default function AccessibilitePage() {
	const content = readMarkdownPage("accessibilite");

	return (
		<div className={fr.cx("fr-container", "fr-mb-8w")}>
			<StartDsfrOnHydration />
			<Breadcrumb
				currentPageLabel={TITLE}
				homeLinkProps={{ href: "/" }}
				segments={[]}
			/>
			<h1>{TITLE}</h1>
			<MarkdownFlow>
				{renderMarkdown(introduction(content))}
				{splitSections(content).map(({ id, label, body }) => (
					<Fragment key={id}>
						<h2 id={id}>{label}</h2>
						{renderMarkdown(body)}
					</Fragment>
				))}
			</MarkdownFlow>
		</div>
	);
}
