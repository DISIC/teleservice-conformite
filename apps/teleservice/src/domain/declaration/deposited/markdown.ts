import { appKindOptions } from "~/payload/selectOptions";
import {
	depositedAuditOutcome,
	type DepositedDeclaration,
	type RgaaVersionLabel,
} from "~/domain/declaration/deposited/snapshot";
import {
	CONFORME,
	type ConformitySeverity,
	getAuditConformity,
	NON_CONFORME,
} from "~/domain/declaration/conformity";
import {
	OBSOLESCENCE_YEARS,
	obsolescenceOf,
	obsoleteSince,
} from "~/domain/declaration/obsolescence";

/** Snapshot dates are calendar dates (YYYY-MM-DD), as the Zod contract enforces. */
type IsoDate = string;

export type DepositedMarkdownOptions = {
	/** Obsolescence is a fact about the reading day, not the snapshot. */
	today: Date;
};

const DEFENSEUR_URL =
	"https://formulaire.defenseurdesdroits.fr/formulaire_saisine/";
const DELEGUE_URL = "https://www.defenseurdesdroits.fr/saisir/delegues";
const ARCOM_URL =
	"https://www.arcom.fr/signaler-ou-alerter/probleme-accessibilite";

export const formatFrDate = (date: IsoDate): string => {
	const [year, month, day] = date.split("-");
	return `${day}/${month}/${year}`;
};

const obsoleteSinceDay = (depositedAt: IsoDate): IsoDate =>
	obsoleteSince(new Date(depositedAt)).toISOString().slice(0, 10);

export const depositLabel = (
	d: Pick<DepositedDeclaration, "firstPublishedAt" | "depositedAt">,
): string =>
	d.depositedAt === d.firstPublishedAt
		? `Publiée le ${formatFrDate(d.depositedAt)}`
		: `Mise à jour : ${formatFrDate(d.depositedAt)}`;

const hasText = (value: string | null | undefined): value is string =>
	!!value && value.trim().length > 0;

const badge = (
	label: string,
	severity: ConformitySeverity,
	{ icon = false }: { icon?: boolean } = {},
) =>
	`<p class="fr-badge fr-badge--${severity} fr-badge--sm${icon ? "" : " fr-badge--no-icon"}">${label}</p>`;

const SERVICE_WORDING = {
	website: {
		subject: "Le site",
		scope: "au site web",
		of: "du site",
		for: "pour le site",
	},
	mobile_app: {
		subject: "L’application mobile",
		scope: "à l’application mobile",
		of: "de l’application mobile",
		for: "pour l’application mobile",
	},
	other: {
		subject: "Le service",
		scope: "à",
		of: "du service",
		for: "pour le service",
	},
};

const serviceWording = (appKindLabel: DepositedDeclaration["appKindLabel"]) => {
	const kind = appKindOptions.find((o) => o.label === appKindLabel)?.value;
	return kind === "website" || kind === "mobile_app"
		? SERVICE_WORDING[kind]
		: SERVICE_WORDING.other;
};

const lowerFirst = (text: string) =>
	`${text.charAt(0).toLowerCase()}${text.slice(1)}`;

const rgaaVersionNumber = (label: string) => label.replace(/^RGAA\s*/, "");

const bulletList = (items: string[]) => items.map((item) => `- ${item}`);

// Contact and remedy channels stand apart: a loose list spaces its items.
const spacedList = (items: string[]) =>
	items.flatMap((item) => [`- ${item}`, ""]);

// French enumerations close each item but the last with « ; ».
const enumeration = (items: string[]) =>
	bulletList(
		items.map((item, index) => (index < items.length - 1 ? `${item} ;` : item)),
	);

const escapeLinkText = (text: string) => text.replace(/[\\[\]]/g, "\\$&");

// A URL without a scheme, like "www.site.gouv.fr", links over https.
const absoluteUrl = (url: string) =>
	/^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`;

const linkDestination = (url: string) =>
	/[\s()<>]/.test(url)
		? `<${url.replace(/[<>\s]/g, (char) => encodeURIComponent(char))}>`
		: url;

const link = (label: string, url: string) =>
	`[${escapeLinkText(label)}](${linkDestination(absoluteUrl(url.trim()))})`;

const urlLink = (url: string) => link(url.trim(), url);

const serviceLink = (d: DepositedDeclaration) =>
	hasText(d.url) ? urlLink(d.url) : `**${d.name}**`;

const emailLink = (email: string) =>
	link(email.trim(), `mailto:${email.trim()}`);

const section = (heading: string, ...lines: (string | null)[]) => [
	heading,
	"",
	...lines.filter((line): line is string => line !== null),
	"",
];

const filled = <T>(items: (T | null)[]): T[] =>
	items.filter((item): item is T => item !== null);

const schemaLinks = (d: DepositedDeclaration): string[] =>
	filled([
		hasText(d.schema.schemaUrl)
			? `${hasText(d.schema.schemaName) ? d.schema.schemaName : "Schéma pluriannuel de mise en accessibilité"} : ${urlLink(d.schema.schemaUrl)}`
			: null,
		...d.schema.actionPlanUrls.map((plan) =>
			hasText(plan.url)
				? `${hasText(plan.name) ? plan.name : "Plan d’actions"} : ${urlLink(plan.url)}`
				: null,
		),
	]);

const namedLink = (name: string, url: string) =>
	link(hasText(name) ? name.trim() : url.trim(), url);

// The first action plan is the current year's; the others are earlier years.
const rgaa5SchemaLinks = (d: DepositedDeclaration): string[] => {
	const [current, ...previous] = d.schema.actionPlanUrls
		.filter((plan) => hasText(plan.url))
		.map((plan) => namedLink(plan.name, plan.url));
	return filled([
		hasText(d.schema.schemaUrl)
			? `**Schéma pluriannuel** ${namedLink(d.schema.schemaName, d.schema.schemaUrl)}`
			: null,
		current
			? `**Plan d’action de l’année en cours** ${current}${previous.length > 0 ? `<br/>**et des années antérieures** ${previous.join(", ")}` : ""}`
			: null,
	]);
};

const contactChannels = (d: DepositedDeclaration): string[] =>
	filled([
		hasText(d.contact.url)
			? `**Envoyer un message sur le formulaire**<br/>${urlLink(d.contact.url)}`
			: null,
		hasText(d.contact.email)
			? `**Contacter la personne responsable de l’accessibilité**<br/>${emailLink(d.contact.email)}`
			: null,
	]);

const DEFENSEUR_POSTAL_ADDRESS =
	"Défenseur des droits<br/>Libre réponse 71120<br/>75342 Paris CEDEX 07";
export const HINT_TEXT_CLASS = "fr-hint-text";

const ARCOM_POSTAL_ADDRESS = "ARCOM<br/>2-10 rue Brahms<br/>75012 Paris";

type NonAccessiblePart = [heading: string, text: string | null | undefined];

const nonAccessibleParts = (
	d: DepositedDeclaration,
	nonConformities: NonAccessiblePart[],
): string[] =>
	[
		...nonConformities,
		[
			"### Dérogations pour charge disproportionnée",
			d.audit.disproportionnedCharge,
		] satisfies NonAccessiblePart,
		[
			"### Contenus non soumis à l’obligation d’accessibilité",
			d.audit.optionalElements,
		] satisfies NonAccessiblePart,
	]
		.filter((part): part is [string, string] => hasText(part[1]))
		.flatMap(([heading, text]) => [heading, "", text.trim(), ""]);

const rgaa4Introduction = (d: DepositedDeclaration): string[] => {
	const links = schemaLinks(d);

	return [
		`${d.entityName} s’engage à rendre ses sites internet, intranet, extranet et ses progiciels accessibles (et ses applications mobiles et mobilier urbain numérique) conformément à l’article 47 de la loi n°2005-102 du 11 février 2005.`,
		"",
		...(links.length > 0
			? [
					`À cette fin, ${d.entityName} met en œuvre la stratégie et les actions suivantes :`,
					"",
					...enumeration(links),
					"",
				]
			: []),
		`Cette déclaration d’accessibilité s’applique ${serviceWording(d.appKindLabel).scope} ${serviceLink(d)}`,
		"",
	];
};

const rgaa4Conformity = (d: DepositedDeclaration): string[] => {
	const wording = serviceWording(d.appKindLabel);
	const name = `**${hasText(d.url) ? link(d.name, d.url) : d.name}**`;
	const subject = `${wording.subject} ${name}`;
	const version = rgaaVersionNumber(d.audit.rgaa_version);
	const rgaa = `avec le référentiel général d’amélioration de l’accessibilité (RGAA)`;

	if (!d.audit.isRealised) {
		return section(
			"## État de conformité",
			badge(NON_CONFORME.label, NON_CONFORME.severity),
			"",
			`${subject} n’a pas fait l’objet d’un audit de conformité et est réputé **non conforme** ${rgaa}.`,
			"",
			"### Résultats des tests",
			"",
			`En l’absence d’audit, ${lowerFirst(wording.subject)} **${d.name}** est **non conforme** ${rgaa}.`,
		);
	}

	const status = getAuditConformity(depositedAuditOutcome(d.audit));

	return section(
		"## État de conformité",
		badge(status.label, status.severity),
		"",
		`${subject} est **${status.label.toLowerCase()}** ${rgaa}, version ${version}.`,
		"",
		"### Résultats des tests",
		"",
		status === NON_CONFORME
			? `${wording.subject} **${d.name}** est **non conforme** avec le référentiel général d’amélioration de l’accessibilité version ${version}.`
			: `L’audit de conformité réalisé par **${d.audit.realised_by}** révèle que **${d.audit.rate}%** des critères du **RGAA version ${version}** sont respectés.`,
	);
};

const rgaa4NonAccessibleContent = (d: DepositedDeclaration): string[] => {
	if (!d.audit.isRealised) return [];
	const parts = nonAccessibleParts(d, [
		["### Non-conformités", d.audit.nonCompliantElements],
	]);
	return parts.length > 0
		? section("## Contenus non accessibles", ...parts)
		: [];
};

const rgaa4Establishment = (
	d: DepositedDeclaration,
	obsolete: boolean,
): string[] => {
	const established = `Cette déclaration a été établie le **${formatFrDate(d.firstPublishedAt)}**.`;
	const dates = obsolete
		? `${established} Elle est obsolète depuis le **${formatFrDate(obsoleteSinceDay(d.depositedAt))}**.`
		: d.depositedAt !== d.firstPublishedAt
			? `${established} Elle a été mise à jour le **${formatFrDate(d.depositedAt)}**.`
			: established;

	const technologies = d.audit.technologies.map(
		(technology) => technology.name,
	);

	const auditDetails = d.audit.isRealised
		? [
				...(technologies.length > 0
					? [
							`### Technologies utilisées pour la réalisation ${serviceWording(d.appKindLabel).of}`,
							"",
							...enumeration(technologies),
							"",
						]
					: []),
				...(d.audit.testEnvironments.length > 0
					? [
							"### Environnement de test",
							"",
							"Les vérifications de restitution de contenus ont été réalisées sur la base de la combinaison fournie par la base de référence du RGAA, avec les versions suivantes :",
							"",
							...bulletList(d.audit.testEnvironments),
							"",
						]
					: []),
				...(d.audit.usedTools.length > 0
					? [
							"### Outils pour évaluer l’accessibilité",
							"",
							...bulletList(d.audit.usedTools),
							"",
						]
					: []),
				...(hasText(d.audit.compliantElements)
					? [
							`### Pages ${serviceWording(d.appKindLabel).of} ayant fait l’objet de la vérification de conformité`,
							"",
							d.audit.compliantElements.trim(),
							"",
						]
					: []),
			]
		: [];

	return [
		"## Établissement de cette déclaration d’accessibilité",
		"",
		dates,
		"",
		...auditDetails,
	];
};

const rgaa4FeedbackAndContact = (d: DepositedDeclaration): string[] => {
	const channels = contactChannels(d);

	return [
		"## Retour d’information et contact",
		"",
		`Si vous n’arrivez pas à accéder à un contenu ou à un service, vous pouvez contacter la personne responsable de ${d.name} pour être orienté vers une alternative accessible ou obtenir le contenu sous une autre forme.`,
		"",
		...spacedList(channels),
		"### Voies de recours",
		"",
		`Si vous constatez un défaut d’accessibilité vous empêchant d’accéder à un contenu ou une fonctionnalité ${serviceWording(d.appKindLabel).of}, que vous nous le signalez et que vous ne parvenez pas à obtenir une réponse de notre part, vous êtes en droit de faire parvenir vos doléances ou une demande de saisine au Défenseur des droits.`,
		"",
		"Plusieurs moyens sont à votre disposition :",
		"",
		`- Écrire un message au [Défenseur des droits](${DEFENSEUR_URL})`,
		`- Contacter le [délégué](${DELEGUE_URL}) du Défenseur des droits dans votre région`,
		`- Envoyer un courrier par la poste (gratuit, ne pas mettre de timbre) :<br/>${DEFENSEUR_POSTAL_ADDRESS}`,
	];
};

const rgaa4Body = (d: DepositedDeclaration, obsolete: boolean): string[] => [
	`# Déclaration d’accessibilité de ${d.name}`,
	"",
	...(obsolete ? [obsoleteNotice(), ""] : []),
	...rgaa4Introduction(d),
	...rgaa4Conformity(d),
	...rgaa4NonAccessibleContent(d),
	...rgaa4Establishment(d, obsolete),
	...rgaa4FeedbackAndContact(d),
];

export const DECLARATION_DATES_CLASS = "fr-text--sm";

const rgaa5Dates = (d: DepositedDeclaration): string => {
	const lines = [
		`Date de déclaration initiale : ${formatFrDate(d.firstPublishedAt)}`,
		...(d.depositedAt !== d.firstPublishedAt
			? [`Mise à jour : ${formatFrDate(d.depositedAt)}`]
			: []),
	];
	return `<p class="${DECLARATION_DATES_CLASS}">${lines.join("<br/>")}</p>`;
};

const rgaa5FeedbackAndContact = (d: DepositedDeclaration): string[] => {
	const channels = contactChannels(d);

	return section(
		"## Retour d’information et contact",
		`Après avoir consulté la page relative à l’accessibilité ${serviceWording(d.appKindLabel).of} ${serviceLink(d)}, si vous n’arrivez pas à accéder à un contenu ou à un service, vous pouvez contacter son responsable pour être orienté vers une solution alternative accessible ou obtenir le contenu sous une autre forme${channels.length > 0 ? " :" : "."}`,
		"",
		...spacedList(channels),
	);
};

const rgaa5Remedies = (): string[] =>
	section(
		"## Voies de recours",
		"### Contacter l’Arcom",
		"",
		"Pour signaler un défaut de conformité et en l’absence d’une solution alternative accessible, vous pouvez saisir l’Autorité de régulation de la communication audiovisuelle et numérique (ARCOM) :",
		"",
		...spacedList([
			`**Envoyer un message à l’Arcom**<br/>${urlLink(ARCOM_URL)}`,
			`**Envoyer un courrier par voie postale**<br/>${ARCOM_POSTAL_ADDRESS}`,
		]),
		"### Contacter le Défenseur des droits",
		"",
		"Si vous vous estimez lésé dans vos droits et libertés ou victime de discrimination, vous pouvez saisir le Défenseur des droits :",
		"",
		...spacedList([
			`**Envoyer un message au Défenseur des droits**<br/>${urlLink(DEFENSEUR_URL)}`,
			`**Contacter le délégué du Défenseur des droits dans votre région**<br/>${urlLink(DELEGUE_URL)}`,
			`**Envoyer un courrier par voie postale**<span class="${HINT_TEXT_CLASS}">Gratuit, ne pas mettre de timbre</span>${DEFENSEUR_POSTAL_ADDRESS}`,
		]),
	);

const rgaa5Commitment = (d: DepositedDeclaration): string[] => {
	const links = rgaa5SchemaLinks(d);

	return section(
		"## Engagement en matière d’accessibilité numérique",
		`**${d.entityName}** s’engage à rendre ses services de communication au public en ligne accessibles conformément à l’article 47 de la loi n° 2005-102 du 11 février 2005.`,
		...(links.length > 0
			? [
					"",
					"À cette fin, il met en œuvre la stratégie et les actions suivantes :",
					"",
					...bulletList(links),
				]
			: []),
	);
};

const rgaa5Conformity = (d: DepositedDeclaration): string[] => {
	const status = getAuditConformity(depositedAuditOutcome(d.audit));
	const version = rgaaVersionNumber(d.audit.rgaa_version);

	return section(
		"## État de conformité",
		badge(status.label, status.severity),
		"",
		`**${d.name}** est **${status.label.toLowerCase()}** avec le référentiel général d’amélioration de l’accessibilité version **${version}**${status === CONFORME ? "." : " en raison des non-conformités énumérées ci-dessous."}`,
	);
};

const rgaa5AuditedSample = (d: DepositedDeclaration): string[] =>
	hasText(d.audit.compliantElements)
		? section(
				"## Échantillon audité",
				`Éléments ${serviceWording(d.appKindLabel).of} ayant fait l’objet de la vérification de conformité :`,
				"",
				d.audit.compliantElements.trim(),
			)
		: [];

const rgaa5TestResults = (d: DepositedDeclaration): string[] => {
	const auditor = d.audit.isInternal
		? `en interne par le service ${d.audit.realised_by}`
		: `par la société ou personne morale ${d.audit.realised_by}`;
	const when = hasText(d.audit.date)
		? `, le **${formatFrDate(d.audit.date)}**,`
		: "";

	return section(
		"## Résultats des tests",
		`L’audit de conformité réalisé **${auditor}**${when} révèle que :`,
		"",
		`- **${d.audit.rate}%** des critères RGAA version **${rgaaVersionNumber(d.audit.rgaa_version)}** sont respectés.`,
	);
};

const rgaa5NonAccessibleContent = (d: DepositedDeclaration): string[] => {
	const parts = nonAccessibleParts(d, [
		["### Non-conformités bloquantes", d.audit.blockingElements],
		["### Non-conformités non bloquantes", d.audit.nonCompliantElements],
	]);
	return parts.length > 0
		? section(
				"## Contenus non accessibles",
				`Les contenus ${serviceWording(d.appKindLabel).of} listés ci-dessous ne sont pas conformes aux exigences d’accessibilité pour les raisons suivantes :`,
				"",
				...parts,
			)
		: [];
};

const rgaa5TestEnvironment = (d: DepositedDeclaration): string[] =>
	d.audit.testEnvironments.length > 0
		? section(
				"## Environnement de test",
				"Les tests de conformité ont été effectués avec les combinaisons de logiciels de navigation et outils d’assistance suivants :",
				"",
				...bulletList(d.audit.testEnvironments),
			)
		: [];

const rgaa5Body = (d: DepositedDeclaration, obsolete: boolean): string[] => [
	`# Déclaration d’accessibilité ${serviceWording(d.appKindLabel).for} ${d.name}`,
	"",
	rgaa5Dates(d),
	"",
	...(obsolete ? [obsoleteNotice(), ""] : []),
	...rgaa5FeedbackAndContact(d),
	...rgaa5Remedies(),
	...rgaa5Commitment(d),
	...rgaa5Conformity(d),
	...rgaa5AuditedSample(d),
	...rgaa5TestResults(d),
	...rgaa5NonAccessibleContent(d),
	...rgaa5TestEnvironment(d),
];

const BODY_BY_RGAA_VERSION: Record<
	RgaaVersionLabel,
	(d: DepositedDeclaration, obsolete: boolean) => string[]
> = {
	"RGAA 4": rgaa4Body,
	"RGAA 5": rgaa5Body,
};

export const OBSOLETE_NOTICE_CLASS = "declaration-obsolete";

const obsoleteNotice = () =>
	[
		`<div class="${OBSOLETE_NOTICE_CLASS}">`,
		badge("Obsolète", "error", { icon: true }),
		'<p class="fr-h6">Cette déclaration est obsolète.</p>',
		`<p>Cette déclaration a plus de ${OBSOLESCENCE_YEARS} ans. Conformément à la législation, elle doit être actualisée.</p>`,
		"</div>",
	].join("\n");

export function buildDepositedMarkdown(
	declaration: DepositedDeclaration,
	{ today }: DepositedMarkdownOptions,
): string {
	const obsolete =
		hasText(declaration.depositedAt) &&
		obsolescenceOf(new Date(declaration.depositedAt), today) === "obsolete";

	// Without an audit there is no RGAA version to follow: the RGAA 4 model states the non-conformity.
	const body = declaration.audit.isRealised
		? BODY_BY_RGAA_VERSION[declaration.audit.rgaa_version]
		: rgaa4Body;

	return body(declaration, obsolete)
		.join("\n")
		.replace(/\n{3,}/g, "\n\n")
		.trimEnd()
		.concat("\n");
}
