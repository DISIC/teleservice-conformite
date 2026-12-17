import { fr } from "@codegouvfr/react-dsfr";
import type { ReactNode } from "react";
import { StartDsfrOnHydration } from "~/dsfr-bootstrap";
import { introduction, readMarkdownPage, splitSections } from "~/lib/content";
import { renderMarkdown } from "./helpers/markdown";
import MarkdownFlow from "./MarkdownFlow";
import MarkdownSections from "./MarkdownSections";
import PageHero from "./PageHero";
import type { PictogramId } from "./Pictogram";
import SectionSidebarList from "./SectionSidebarList";

interface EditorialPageProps {
	page: string;
	title: string;
	breadcrumbCurrentPageLabel: string;
	breadcrumbSegments?: { label: string; linkProps: { href: string } }[];
	description?: string;
	pictogram: PictogramId;
	withSidebar?: boolean;
	leadingSections?: { id: string; label: string; content: ReactNode }[];
}

export default function EditorialPage({
	page,
	title,
	breadcrumbCurrentPageLabel,
	breadcrumbSegments = [],
	description,
	pictogram,
	withSidebar = false,
	leadingSections = [],
}: EditorialPageProps) {
	const content = readMarkdownPage(page);
	const intro = introduction(content);
	const sections = splitSections(content);

	const body = (
		<>
			{intro && (
				<MarkdownFlow className={fr.cx("fr-mb-6w")}>
					{renderMarkdown(intro)}
				</MarkdownFlow>
			)}
			{leadingSections.map(({ id, content }) => (
				<div key={id} className={fr.cx("fr-mb-6w")}>
					{content}
				</div>
			))}
			<MarkdownSections sections={sections} />
		</>
	);

	return (
		<>
			<StartDsfrOnHydration />
			<PageHero
				breadcrumbCurrentPageLabel={breadcrumbCurrentPageLabel}
				breadcrumbSegments={breadcrumbSegments}
				title={title}
				description={description}
				pictogram={pictogram}
				backgroundColor={fr.colors.decisions.background.alt.blueEcume.default}
				ellipseColor={
					fr.colors.decisions.background.actionLow.blueEcume.default
				}
			/>
			<div className={fr.cx("fr-container", "fr-my-8w")}>
				{withSidebar ? (
					<div className={fr.cx("fr-grid-row", "fr-grid-row--gutters")}>
						<div className={fr.cx("fr-col-12", "fr-col-md-4")}>
							<SectionSidebarList
								sections={[...leadingSections, ...sections].map(
									({ id, label }) => ({ id, label }),
								)}
							/>
						</div>
						<div className={fr.cx("fr-col-12", "fr-col-md-8")}>{body}</div>
					</div>
				) : (
					<div className={fr.cx("fr-grid-row", "fr-grid-row--center")}>
						<div className={fr.cx("fr-col-12", "fr-col-md-10", "fr-col-lg-8")}>
							{body}
						</div>
					</div>
				)}
			</div>
		</>
	);
}
