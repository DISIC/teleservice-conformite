import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { ContentModel } from "./build";
import {
	type Critere,
	CriteresFile,
	type Declinaison,
	GlossaireFile,
	REFERENTIEL_IDS,
	REFERENTIELS,
	type Test,
	type Thematique,
} from "./schema/published";

export type PublishOptions = {
	version: string;
	date?: string;
	source?: string;
};

export type PublishedFiles = {
	criteres: CriteresFile;
	glossaire: GlossaireFile;
};

export const DEFAULT_PUBLISH_OPTIONS: PublishOptions = {
	version: "5.0",
	source: "https://github.com/DISIC/RGAA5/tree/main/rgaa/content",
};

const GLOSSARY_LINK = /\]\(#([^)\s#(\]]+)\)/g;

// Published links are paths of the site, resolved from any of its pages.
const TERM_URL = "/glossaire/#{slug}";

export function toPublished(
	model: ContentModel,
	options: PublishOptions = DEFAULT_PUBLISH_OPTIONS,
): PublishedFiles {
	const termUrl = TERM_URL;
	const linkTerms = (text: string) =>
		text.replace(
			GLOSSARY_LINK,
			(_, slug: string) => `](${termUrl.replace("{slug}", slug)})`,
		);
	const header = {
		rgaa: {
			version: options.version,
			...(options.date ? { date: options.date } : {}),
		},
		...(options.source ? { source: options.source } : {}),
	};
	return {
		criteres: CriteresFile.parse({
			...header,
			urls: {
				criterion: "/rgaa/{referentiel}/criteres#{number}",
				test: "/rgaa/{referentiel}/criteres#{number}",
				term: termUrl,
			},
			referentiels: REFERENTIEL_IDS.map((id) => {
				const criteriaCount = model.topics
					.flatMap((topic) => topic.criteria)
					.filter((critere) => critere.referentiels[id]).length;

				return {
					id,
					title: REFERENTIELS[id].title,
					description: REFERENTIELS[id].description(criteriaCount),
					criteriaCount,
				};
			}),
			topics: model.topics.map((topic) => publishTopic(topic, linkTerms)),
		}),
		glossaire: GlossaireFile.parse({
			...header,
			terms: model.terms.map((terme) => ({
				...terme,
				definition: linkTerms(terme.definition),
			})),
		}),
	};
}

type LinkTerms = (text: string) => string;

function publishTopic(topic: Thematique, linkTerms: LinkTerms): Thematique {
	return {
		...topic,
		criteria: topic.criteria.map((critere) =>
			publishCritere(critere, linkTerms),
		),
	};
}

function publishCritere(critere: Critere, linkTerms: LinkTerms): Critere {
	const referentiels: Critere["referentiels"] = {};
	for (const id of REFERENTIEL_IDS) {
		const declinaison = critere.referentiels[id];
		if (declinaison)
			referentiels[id] = publishDeclinaison(declinaison, linkTerms);
	}
	return { ...critere, title: linkTerms(critere.title), referentiels };
}

function publishDeclinaison(
	declinaison: Declinaison,
	linkTerms: LinkTerms,
): Declinaison {
	const appendix = declinaison.appendix;
	return {
		tests: declinaison.tests.map((test) => publishTest(test, linkTerms)),
		...(appendix
			? {
					appendix: {
						...appendix,
						...(appendix.particularCases
							? { particularCases: linkTerms(appendix.particularCases) }
							: {}),
						...(appendix.technicalNotes
							? { technicalNotes: linkTerms(appendix.technicalNotes) }
							: {}),
					},
				}
			: {}),
	};
}

function publishTest(test: Test, linkTerms: LinkTerms): Test {
	return {
		...test,
		title: linkTerms(test.title),
		...(test.conditions ? { conditions: test.conditions.map(linkTerms) } : {}),
		...(test.methodology ? { methodology: linkTerms(test.methodology) } : {}),
	};
}

// Tabs and a final newline match the repository formatter, so the committed files never churn.
export function serialize(value: unknown): string {
	return `${JSON.stringify(value, null, "\t")}\n`;
}

export function writePublished(
	dataDir: string,
	files: PublishedFiles,
): string[] {
	const dir = path.join(
		dataDir,
		files.criteres.rgaa.version.split(".")[0] ?? "",
	);
	mkdirSync(dir, { recursive: true });
	const entries: [string, unknown][] = [
		["criteres.json", files.criteres],
		["glossaire.json", files.glossaire],
	];
	return entries.map(([name, value]) => {
		const file = path.join(dir, name);
		writeFileSync(file, serialize(value));
		return file;
	});
}
