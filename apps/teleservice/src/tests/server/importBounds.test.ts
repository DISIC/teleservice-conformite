import { describe, expect, it } from "vitest";
import {
	LIST_MAX,
	LONG_TEXT_MAX,
	SHORT_TEXT_MAX,
	URL_MAX,
} from "~/forms/rules";
import { normalizeAraReport } from "~/server/api/routers/declaration/utils";
import { SECTION_PATCH } from "~/server/api/utils/section-write";

const oversizedReport = {
	procedureName: "n".repeat(SHORT_TEXT_MAX + 50),
	procedureUrl: `https://example.fr/${"p".repeat(URL_MAX)}`,
	notCompliantContent: "x".repeat(LONG_TEXT_MAX + 5_000),
	pageDistributions: Array.from({ length: 1_000 }, (_, i) => ({
		name: `Page ${i} ${"y".repeat(40)}`,
	})),
	context: {
		technologies: Array.from(
			{ length: LIST_MAX + 10 },
			(_, i) => `Techno ${i} ${"z".repeat(SHORT_TEXT_MAX)}`,
		),
	},
};

describe("import bounds", () => {
	it("cuts an oversized ARA report to what a section save accepts", () => {
		const data = normalizeAraReport(oversizedReport);

		expect(data.service.name).toHaveLength(SHORT_TEXT_MAX);
		expect(data.service.url).toBeNull();
		expect(
			SECTION_PATCH.audit.safeParse({
				nonCompliantElements: data.nonCompliantElements,
				technologies: data.technologies,
				compliantElements: data.compliantElements
					.map((page) => `- ${page}`)
					.join("\n"),
			}).success,
		).toBe(true);
	});

	it("keeps whole page lines when the pages list is cut", () => {
		const data = normalizeAraReport(oversizedReport);

		expect(data.compliantElements.length).toBeLessThan(1_000);
		expect(data.compliantElements.at(-1)).toMatch(/^Page \d+ y{40}$/);
	});

	it("leaves a report within bounds untouched", () => {
		const data = normalizeAraReport({
			procedureName: "Démarche",
			notCompliantContent: "Quelques images",
			context: { technologies: ["HTML"] },
		});

		expect(data).toMatchObject({
			service: { name: "Démarche" },
			nonCompliantElements: "Quelques images",
			technologies: ["HTML"],
		});
	});
});
