import { describe, expect, it } from "vitest";
import type { DepositedDeclaration } from "~/domain/declaration/deposited/snapshot";
import {
	buildDepositedMarkdown,
	depositLabel,
} from "~/domain/declaration/deposited/markdown";

const TODAY = new Date("2026-09-07T12:00:00.000Z");

function depositedDeclaration(
	overrides: Partial<DepositedDeclaration> = {},
): DepositedDeclaration {
	return {
		name: "Impôts particulier (SIP)",
		entityName: "La Direction Générale des Finances (DGFIP)",
		schema: {
			schemaName: "Schéma pluriannuel de mise en accessibilité 2023-2025",
			schemaUrl: "https://www.lienschemapluriannuel.gouv.fr",
			actionPlanUrls: [
				{
					name: "Actions réalisées en 2022-2023",
					url: "https://www.liensactions.gouv.fr",
				},
				{
					name: "Plan d’actions 2023-2025",
					url: "https://www.lienschemaannuell.gouv.fr",
				},
			],
		},
		appKindLabel: "Site web",
		url: "www.impotspparticulier.gouv.fr",
		firstPublishedAt: "2025-03-24",
		depositedAt: "2025-03-27",
		audit: {
			isRealised: true,
			rgaa_version: "RGAA 4",
			date: "2025-02-03",
			isInternal: false,
			realised_by: "Orion audit",
			rate: 74,
			blockingElements: "",
			nonCompliantElements: [
				"- La vidéo de présentation de la demande d’aide n’a pas de transcription.",
				"- Le bouton d’envoi du formulaire de déclaration contient un intitulé « Retour » au lieu de « Envoi »",
			].join("\n"),
			disproportionnedCharge:
				"Les archives des comptes rendus des séances du conseil municipal jusqu’en 2010 sont au format PDF image.",
			optionalElements:
				"Cartes de l’Institut géographique national associées à l’annuaire",
			compliantElements: [
				"- page d’accueil : https://www.lienschemaannuell.gouv.fr",
				"- page contact : https://www.lienschemaannuell.gouv.fr",
			].join("\n"),
			technologies: [{ name: "HTML 5" }, { name: "CSS 3" }],
			testEnvironments: ["Firefox et NVDA", "Safari et VoiceOver"],
			usedTools: ["NVDA", "Web Developer Toolbar"],
		},
		contact: {
			url: "https://www.impots/formulairecontact.gouv.fr",
			email: "contact@impotsparticuliers.com",
		},
		...overrides,
	};
}

const rgaa5Declaration = (
	overrides: Partial<DepositedDeclaration["audit"]> = {},
): DepositedDeclaration =>
	depositedDeclaration({
		audit: {
			...depositedDeclaration().audit,
			rgaa_version: "RGAA 5",
			isInternal: true,
			realised_by: "PPP",
			rate: 78,
			blockingElements: "Le paiement en ligne n’est pas utilisable au clavier.",
			technologies: [],
			usedTools: [],
			...overrides,
		},
	});

const snapshot = (name: string) => `./__snapshots__/markdown/${name}.md`;

describe("buildDepositedMarkdown", () => {
	it("renders the full, redeposited declaration", async () => {
		await expect(
			buildDepositedMarkdown(depositedDeclaration(), { today: TODAY }),
		).toMatchFileSnapshot(snapshot("full-redeposited"));
	});

	it("renders the full, redeposited RGAA 5 declaration", async () => {
		await expect(
			buildDepositedMarkdown(rgaa5Declaration(), { today: TODAY }),
		).toMatchFileSnapshot(snapshot("rgaa5-full-redeposited"));
	});

	it("renders a declaration whose audit was not performed", async () => {
		await expect(
			buildDepositedMarkdown(
				depositedDeclaration({
					firstPublishedAt: "2026-08-27",
					depositedAt: "2026-08-27",
					audit: {
						isRealised: false,
						rgaa_version: "RGAA 4",
						date: "",
						isInternal: false,
						realised_by: "",
						rate: 0,
						blockingElements: "",
						nonCompliantElements: "",
						disproportionnedCharge: "",
						optionalElements: "",
						compliantElements: "",
						technologies: [],
						testEnvironments: [],
						usedTools: [],
					},
				}),
				{ today: TODAY },
			),
		).toMatchFileSnapshot(snapshot("no-audit"));
	});

	it("renders an obsolete declaration", async () => {
		await expect(
			buildDepositedMarkdown(
				depositedDeclaration({
					firstPublishedAt: "2023-03-24",
					depositedAt: "2023-03-24",
				}),
				{ today: TODAY },
			),
		).toMatchFileSnapshot(snapshot("obsolete"));
	});

	describe("dates sentence", () => {
		it("states only the establishment date on a first publication", () => {
			const md = buildDepositedMarkdown(
				depositedDeclaration({
					firstPublishedAt: "2026-08-27",
					depositedAt: "2026-08-27",
				}),
				{ today: TODAY },
			);
			expect(md).toContain(
				"Cette déclaration a été établie le **27/08/2026**.\n",
			);
			expect(md).not.toContain("mise à jour");
		});

		it("adds the update date once redeposited", () => {
			expect(
				buildDepositedMarkdown(depositedDeclaration(), { today: TODAY }),
			).toContain(
				"établie le **24/03/2025**. Elle a été mise à jour le **27/03/2025**.",
			);
		});
	});

	describe("conformity", () => {
		it("badges the conformity status from the audit rate", () => {
			expect(
				buildDepositedMarkdown(depositedDeclaration(), { today: TODAY }),
			).toContain(
				'<p class="fr-badge fr-badge--new fr-badge--sm fr-badge--no-icon">Partiellement conforme</p>',
			);
			expect(
				buildDepositedMarkdown(
					depositedDeclaration({
						audit: { ...depositedDeclaration().audit, rate: 100 },
					}),
					{ today: TODAY },
				),
			).toContain("fr-badge--success");
		});

		it("lists the technologies of an RGAA 4 audit only", () => {
			const withVersion = (rgaa_version: string) =>
				buildDepositedMarkdown(
					depositedDeclaration({
						audit: {
							...depositedDeclaration().audit,
							rgaa_version,
							technologies: [{ name: "HTML5" }, { name: "CSS" }],
						},
					} as never),
					{ today: TODAY },
				);
			expect(withVersion("RGAA 4")).toContain(
				"### Technologies utilisées pour la réalisation du site\n\n- HTML5 ;\n- CSS",
			);
			expect(withVersion("RGAA 5")).not.toContain("### Technologies");
		});

		it("keeps the audit conformity of an obsolete declaration", () => {
			const md = buildDepositedMarkdown(
				depositedDeclaration({
					firstPublishedAt: "2023-03-24",
					depositedAt: "2023-03-24",
				}),
				{ today: TODAY },
			);
			expect(md).not.toContain("réputé **non conforme**");
			expect(md).toContain("est **partiellement conforme**");
			expect(md).toContain("Elle est obsolète depuis le **24/03/2026**.");
			expect(md).toContain('<div class="declaration-obsolete">');
			expect(md).toContain("74%");
		});

		it.each([
			[100, "Conforme", "conforme"],
			[74, "Partiellement conforme", "partiellement conforme"],
			[30, "Non conforme", "non conforme"],
		])("keeps a %i%% audit %s once obsolete", (rate, badgeLabel, wording) => {
			const md = buildDepositedMarkdown(
				depositedDeclaration({
					firstPublishedAt: "2023-03-24",
					depositedAt: "2023-03-24",
					audit: { ...depositedDeclaration().audit, rate },
				}),
				{ today: TODAY },
			);
			expect(md).toContain('<div class="declaration-obsolete">');
			expect(md).toContain(`no-icon">${badgeLabel}</p>`);
			expect(md).toContain(`est **${wording}** avec le référentiel`);
			expect(md).not.toContain("réputé **non conforme**");
		});

		it("states non-conformity in the test results when no audit was performed", () => {
			const md = buildDepositedMarkdown(
				depositedDeclaration({
					audit: { ...depositedDeclaration().audit, isRealised: false },
				}),
				{ today: TODAY },
			);
			expect(md).toContain(
				"n’a pas fait l’objet d’un audit de conformité et est réputé **non conforme**",
			);
			expect(md).toContain(
				"### Résultats des tests\n\nEn l’absence d’audit, le site **Impôts particulier (SIP)** est **non conforme** avec le référentiel général d’amélioration de l’accessibilité (RGAA).",
			);
			expect(md).not.toContain("L’audit de conformité réalisé par");
			expect(md).not.toContain("Contenus non accessibles");
			expect(md).not.toContain("Environnement de test");
			expect(md).not.toContain("Pages du site");
		});
	});

	describe("test results", () => {
		it("states non-conformity instead of the rate below 50%", () => {
			const md = buildDepositedMarkdown(
				depositedDeclaration({
					audit: { ...depositedDeclaration().audit, rate: 49 },
				}),
				{ today: TODAY },
			);
			expect(md).toContain(
				"### Résultats des tests\n\nLe site **Impôts particulier (SIP)** est **non conforme** avec le référentiel général d’amélioration de l’accessibilité version 4.",
			);
			expect(md).not.toContain("révèle que");
		});

		it("reports the audit rate from 50%", () => {
			const md = buildDepositedMarkdown(
				depositedDeclaration({
					audit: { ...depositedDeclaration().audit, rate: 50 },
				}),
				{ today: TODAY },
			);
			expect(md).toContain("révèle que **50%** des critères");
		});
	});

	describe("scope sentence", () => {
		it("names the service type", () => {
			expect(
				buildDepositedMarkdown(depositedDeclaration(), { today: TODAY }),
			).toContain(
				"s’applique au site web [www.impotspparticulier.gouv.fr](https://www.impotspparticulier.gouv.fr)",
			);
		});

		it("names a mobile application with its own article", () => {
			const md = buildDepositedMarkdown(
				depositedDeclaration({ appKindLabel: "Application mobile" }),
				{ today: TODAY },
			);
			expect(md).toContain(
				"s’applique à l’application mobile [www.impotspparticulier.gouv.fr](https://www.impotspparticulier.gouv.fr)",
			);
			expect(md).toContain(
				"### Technologies utilisées pour la réalisation de l’application mobile",
			);
			expect(md).not.toContain("du site");
		});

		it("omits the catch-all « Autre »", () => {
			const md = buildDepositedMarkdown(
				depositedDeclaration({ appKindLabel: "Autre" }),
				{ today: TODAY },
			);
			expect(md).toContain(
				"s’applique à [www.impotspparticulier.gouv.fr](https://www.impotspparticulier.gouv.fr)",
			);
			expect(md).not.toContain("Autre");
			expect(md).toContain("Le service **[Impôts particulier (SIP)]");
		});

		it("names the service without a link when it has no URL", () => {
			const md = buildDepositedMarkdown(depositedDeclaration({ url: "" }), {
				today: TODAY,
			});
			expect(md).toContain(
				"s’applique au site web **Impôts particulier (SIP)**",
			);
			expect(md).not.toContain("]()");
		});

		it("keeps the link intact when the name or URL holds link syntax", () => {
			const md = buildDepositedMarkdown(
				depositedDeclaration({
					name: "Portail [beta]",
					url: "https://example.fr/a (b)",
				}),
				{ today: TODAY },
			);
			expect(md).toContain(
				"[Portail \\[beta\\]](<https://example.fr/a%20(b)>)",
			);
		});
	});

	it("labels unnamed schema links with a generic name", () => {
		const md = buildDepositedMarkdown(
			depositedDeclaration({
				schema: {
					schemaName: "",
					schemaUrl: "https://schema.gouv.fr",
					actionPlanUrls: [{ name: "", url: "https://plan.gouv.fr" }],
				},
			}),
			{ today: TODAY },
		);
		expect(md).toContain(
			"- Schéma pluriannuel de mise en accessibilité : [https://schema.gouv.fr](https://schema.gouv.fr) ;",
		);
		expect(md).toContain(
			"- Plan d’actions : [https://plan.gouv.fr](https://plan.gouv.fr)",
		);
	});
});

describe("buildDepositedMarkdown, RGAA 5 model", () => {
	const render = (overrides: Partial<DepositedDeclaration["audit"]> = {}) =>
		buildDepositedMarkdown(rgaa5Declaration(overrides), { today: TODAY });

	it("names the kind of service in every sentence about it", () => {
		const md = buildDepositedMarkdown(
			{ ...rgaa5Declaration(), appKindLabel: "Application mobile" },
			{ today: TODAY },
		);
		expect(md).toContain(
			"Éléments de l’application mobile ayant fait l’objet de la vérification de conformité :",
		);
		expect(md).toContain(
			"Les contenus de l’application mobile listés ci-dessous",
		);
		expect(md).not.toContain("du site");
	});

	it("leaves out the earlier years when there is a single action plan", () => {
		const declaration = rgaa5Declaration();
		const md = buildDepositedMarkdown(
			{
				...declaration,
				schema: {
					...declaration.schema,
					actionPlanUrls: [{ name: "", url: "www.plan.gouv.fr" }],
				},
			},
			{ today: TODAY },
		);
		expect(md).toContain(
			"- **Plan d’action de l’année en cours** [www.plan.gouv.fr](https://www.plan.gouv.fr)\n",
		);
		expect(md).not.toContain("années antérieures");
	});

	it("orders the sections as the RGAA 5 model does", () => {
		const headings = render()
			.split("\n")
			.filter((line) => line.startsWith("## "));
		expect(headings).toEqual([
			"## Retour d’information et contact",
			"## Voies de recours",
			"## Engagement en matière d’accessibilité numérique",
			"## État de conformité",
			"## Échantillon audité",
			"## Résultats des tests",
			"## Contenus non accessibles",
			"## Environnement de test",
		]);
	});

	it("dates the declaration under its title", () => {
		expect(render()).toContain(
			"# Déclaration d’accessibilité pour le site Impôts particulier (SIP)\n\n" +
				'<p class="fr-text--sm">Date de déclaration initiale : 24/03/2025<br/>Mise à jour : 27/03/2025</p>',
		);
	});

	it("states the rate even when blocking elements make it non conforme", () => {
		const md = render();
		expect(md).toContain(
			'<p class="fr-badge fr-badge--error fr-badge--sm fr-badge--no-icon">Non conforme</p>',
		);
		expect(md).toContain(
			"**Impôts particulier (SIP)** est **non conforme** avec le référentiel général d’amélioration de l’accessibilité version **5** en raison des non-conformités énumérées ci-dessous.",
		);
		expect(md).toContain(
			"L’audit de conformité réalisé **en interne par le service PPP**, le **03/02/2025**, révèle que :\n\n- **78%** des critères RGAA version **5** sont respectés.",
		);
		expect(md).toContain(
			"### Non-conformités bloquantes\n\nLe paiement en ligne n’est pas utilisable au clavier.",
		);
	});

	it("words an external, undated audit", () => {
		expect(render({ isInternal: false, date: "" })).toContain(
			"L’audit de conformité réalisé **par la société ou personne morale PPP** révèle que :",
		);
	});

	it("drops the RGAA 4 tools list and establishment section", () => {
		const md = render({ usedTools: ["NVDA"] });
		expect(md).not.toContain("Outils pour évaluer");
		expect(md).not.toContain("Établissement de cette déclaration");
	});

	it("names both remedies, Arcom first", () => {
		const md = render();
		expect(md.indexOf("### Contacter l’Arcom")).toBeLessThan(
			md.indexOf("### Contacter le Défenseur des droits"),
		);
	});
});

describe("depositLabel", () => {
	it("says « Publiée le » on a first publication", () => {
		expect(
			depositLabel({
				firstPublishedAt: "2026-08-27",
				depositedAt: "2026-08-27",
			}),
		).toBe("Publiée le 27/08/2026");
	});

	it("says « Mise à jour » once redeposited", () => {
		expect(
			depositLabel({
				firstPublishedAt: "2025-03-24",
				depositedAt: "2026-08-27",
			}),
		).toBe("Mise à jour : 27/08/2026");
	});
});
