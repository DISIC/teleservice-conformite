import { describe, expect, it } from "vitest";
import {
	type DepositedDeclaration,
	depositedDeclarationSchema,
} from "~/domain/declaration/deposited/snapshot";
import { getModifiedSections } from "~/domain/declaration/modifiedSections";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";
import {
	completeDeclaration,
	depositedDeclaration,
} from "./declaration.fixture";

const edited = (
	declaration: PopulatedDeclaration,
	overrides: Partial<PopulatedDeclaration>,
) => ({ ...declaration, ...overrides }) as PopulatedDeclaration;

describe("getModifiedSections", () => {
	it("flags nothing for a Brouillon or an unchanged Déposée declaration", () => {
		expect(getModifiedSections(completeDeclaration())).toEqual(new Set());
		expect(getModifiedSections(depositedDeclaration())).toEqual(new Set());
	});

	it("flags only the Section whose public content changed", () => {
		const deposited = depositedDeclaration();
		expect(
			getModifiedSections(edited(deposited, { name: "Nouveau nom" })),
		).toEqual(new Set(["infos"]));
		expect(
			getModifiedSections(
				edited(deposited, {
					contact: { ...deposited.contact, email: "autre@example.fr" },
				} as never),
			),
		).toEqual(new Set(["contact"]));
	});

	it("flags each changed audit Sub-section on its own", () => {
		const deposited = depositedDeclaration({
			audit: {
				isRealised: true,
				rgaa_version: "rgaa_4",
				realisedBy: "Cabinet",
				rate: 80,
				compliantElements: "Accueil",
				testEnvironments: [{ name: "Firefox" }],
			},
		} as never);
		expect(
			getModifiedSections(
				edited(deposited, {
					audit: {
						...deposited.audit,
						rate: 90,
						compliantElements: "Accueil, Contact",
					},
				} as never),
			),
		).toEqual(new Set(["audit-general", "audit-contenus"]));
	});

	it("flags nothing when the snapshot cannot be read", () => {
		expect(
			getModifiedSections(
				edited(depositedDeclaration(), { depositedContent: "{" }),
			),
		).toEqual(new Set());
	});

	// Guards future snapshot fields: each one must belong to a Section.
	it("assigns every snapshot field to a Section, except the organisation's name", () => {
		const deposited = depositedDeclaration();
		const snapshot = JSON.parse(
			deposited.depositedContent as string,
		) as DepositedDeclaration;
		const fields: string[][] = [
			...Object.keys(depositedDeclarationSchema.shape)
				.filter(
					(key) =>
						key !== "audit" && key !== "depositedAt" && key !== "entityName",
				)
				.map((key) => [key]),
			...Object.keys(depositedDeclarationSchema.shape.audit.shape).map(
				(key) => ["audit", key],
			),
		];
		const alter = (value: unknown): unknown => {
			if (typeof value === "string") return `${value}x`;
			if (typeof value === "number") return value + 1;
			if (typeof value === "boolean") return !value;
			if (Array.isArray(value)) return [...value, { name: "x" }];
			if (value === null) return "x";
			const record = { ...(value as Record<string, unknown>) };
			const [first] = Object.keys(record);
			record[first as string] = alter(record[first as string]);
			return record;
		};
		for (const path of fields) {
			const altered = structuredClone(snapshot) as Record<string, unknown>;
			const parent = (
				path.length === 2 ? altered[path[0] as string] : altered
			) as Record<string, unknown>;
			const key = path[path.length - 1] as string;
			const value = parent[key];
			// Fields limited to fixed values must stay valid, or the snapshot no longer parses.
			const replacements: Record<string, () => unknown> = {
				firstPublishedAt: () => "2020-01-01",
				date: () => "2020-01-01",
				appKindLabel: () =>
					value === "Application mobile" ? "Site web" : "Application mobile",
				rgaa_version: () => (value === "RGAA 4" ? "RGAA 5" : "RGAA 4"),
				testEnvironments: () => [...(value as string[]), "x"],
				usedTools: () => [...(value as string[]), "x"],
			};
			parent[key] = replacements[key]?.() ?? alter(value);
			const flagged = getModifiedSections(
				edited(deposited, { depositedContent: JSON.stringify(altered) }),
			);
			expect(flagged.size, path.join(".")).toBeGreaterThan(0);
		}
	});
});
