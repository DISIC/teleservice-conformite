import type { DepositedDeclaration } from "~/domain/declaration/deposited/snapshot";
import type { SectionSlug } from "~/domain/declaration/sections";
import { compareWithDeposit } from "~/domain/declaration/status";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";

/** The part of the public snapshot each Section writes; `depositedAt` belongs to the dépôt itself. */
const SECTION_SNAPSHOT: Record<
	SectionSlug,
	(snapshot: DepositedDeclaration) => unknown
> = {
	// `entityName` follows the organisation, not anything typed in this Section.
	infos: (s) => [s.name, s.appKindLabel, s.url, s.firstPublishedAt],
	"audit-general": (s) => [
		s.audit.isRealised,
		s.audit.rgaa_version,
		s.audit.date,
		s.audit.isInternal,
		s.audit.realised_by,
		s.audit.rate,
	],
	"audit-outils": (s) => [
		s.audit.technologies,
		s.audit.testEnvironments,
		s.audit.usedTools,
	],
	"audit-contenus": (s) => s.audit.compliantElements,
	"audit-non-conformites": (s) => [
		s.audit.blockingElements,
		s.audit.nonCompliantElements,
		s.audit.disproportionnedCharge,
		s.audit.optionalElements,
	],
	schema: (s) => s.schema,
	contact: (s) => s.contact,
};

/** Sections whose public content differs from the last dépôt. Empty for a Brouillon or an unreadable snapshot. */
export function getModifiedSections(
	declaration: PopulatedDeclaration,
): Set<SectionSlug> {
	const comparison = compareWithDeposit(declaration);
	if (comparison === null || comparison === "unreadable") return new Set();
	const { deposited, current } = comparison;
	return new Set(
		(Object.keys(SECTION_SNAPSHOT) as SectionSlug[]).filter(
			(slug) =>
				JSON.stringify(SECTION_SNAPSHOT[slug](current)) !==
				JSON.stringify(SECTION_SNAPSHOT[slug](deposited)),
		),
	);
}
