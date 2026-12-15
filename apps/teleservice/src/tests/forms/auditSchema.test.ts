import { describe, expect, it } from "vitest";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";
import {
	auditContents,
	auditGeneral,
	auditNonConformities,
	auditGeneralDefaultValues,
	auditToGeneralValues,
	auditTools,
	auditToolsToPatch,
	auditToToolsValues,
} from "~/forms/audit/auditSchema";

type Audit = PopulatedDeclaration["audit"];

describe("auditGeneral", () => {
	it("requires answering the realisation question", () => {
		const result = auditGeneral.safeParse({
			isAuditRealised: undefined,
			date: "",
			realisedBy: "",
			rgaa_version: "rgaa_4",
			rate: 0,
		});
		expect(result.error?.issues[0]?.path).toEqual(["isAuditRealised"]);
	});

	it("passes a non-realised audit without further fields", () => {
		expect(
			auditGeneral.safeParse({
				isAuditRealised: false,
				date: "",
				realisedBy: "",
				rgaa_version: "rgaa_4",
				rate: 0,
			}).success,
		).toBe(true);
	});

	it("a realised audit requires the internal answer, the auditor and a 0-100 rate", () => {
		const result = auditGeneral.safeParse({
			isAuditRealised: true,
			date: "",
			realisedBy: "",
			rgaa_version: "rgaa_4",
			rate: 150,
		});
		expect(result.error?.issues.map((i) => i.path)).toEqual([
			["isInternal"],
			["realisedBy"],
			["rate"],
		]);
	});

	it("a realised audit rejects an unfilled (null) rate", () => {
		const result = auditGeneral.safeParse({
			isAuditRealised: true,
			date: "",
			isInternal: false,
			realisedBy: "DINUM",
			rgaa_version: "rgaa_4",
			rate: null,
		});
		expect(result.error?.issues.map((i) => i.path)).toEqual([["rate"]]);
	});

	it("accepts a null rate while the audit is not realised", () => {
		expect(
			auditGeneral.safeParse({
				isAuditRealised: false,
				date: "",
				realisedBy: "",
				rgaa_version: "rgaa_4",
				rate: null,
			}).success,
		).toBe(true);
	});

	it("requires the blocking-elements answer on an RGAA 5 audit", () => {
		const base = {
			isAuditRealised: true,
			date: "",
			isInternal: false,
			realisedBy: "DINUM",
			rate: 80,
		};
		expect(
			auditGeneral
				.safeParse({ ...base, rgaa_version: "rgaa_5" })
				.error?.issues.map((i) => i.path),
		).toEqual([["hasBlockingElements"]]);
		expect(
			auditGeneral.safeParse({
				...base,
				rgaa_version: "rgaa_5",
				hasBlockingElements: false,
			}).success,
		).toBe(true);
		expect(
			auditGeneral.safeParse({ ...base, rgaa_version: "rgaa_4" }).success,
		).toBe(true);
	});

	it("rejects an impossible date while the audit is realised", () => {
		const result = auditGeneral.safeParse({
			isAuditRealised: true,
			date: "0030-01-20",
			isInternal: true,
			realisedBy: "DINUM",
			rgaa_version: "rgaa_4",
			rate: 80,
		});
		expect(result.error?.issues.map((i) => i.message)).toEqual([
			"Date invalide",
		]);
	});

	it("ignores a stale impossible date once the audit is not realised", () => {
		expect(
			auditGeneral.safeParse({
				isAuditRealised: false,
				date: "0030-01-20",
				realisedBy: "",
				rgaa_version: "rgaa_4",
				rate: null,
			}).success,
		).toBe(true);
	});
});

describe("auditNonConformities", () => {
	it("requires the blocking elements once the audit reported some", () => {
		expect(
			auditNonConformities
				.safeParse({ hasBlockingElements: true, blockingElements: "  " })
				.error?.issues.map((i) => i.path),
		).toEqual([["blockingElements"]]);
		expect(
			auditNonConformities.safeParse({
				hasBlockingElements: true,
				blockingElements: "Navigation au clavier impossible",
			}).success,
		).toBe(true);
		expect(
			auditNonConformities.safeParse({ hasBlockingElements: false }).success,
		).toBe(true);
	});
});

describe("auditContents", () => {
	it("requires the compliant elements text", () => {
		expect(auditContents.safeParse({ compliantElements: "" }).success).toBe(
			false,
		);
		expect(
			auditContents.safeParse({ compliantElements: "Textes" }).success,
		).toBe(true);
	});
});

describe("auditTools", () => {
	it("an RGAA 4 audit requires tools, technologies and a test environment", () => {
		const result = auditTools.safeParse({
			rgaa_version: "rgaa_4",
			usedTools: "- ",
			testEnvironments: "",
			technologies: "",
		});
		expect(result.error?.issues.map((i) => i.path)).toEqual([
			["technologies"],
			["usedTools"],
			["testEnvironments"],
		]);
		expect(
			auditTools.safeParse({
				rgaa_version: "rgaa_4",
				usedTools: "- Wave",
				testEnvironments: "- NVDA avec Firefox\n- VoiceOver avec Safari",
				technologies: "- HTML5",
			}).success,
		).toBe(true);
	});

	it("rejects a line that is not a list item", () => {
		const result = auditTools.safeParse({
			rgaa_version: "rgaa_4",
			usedTools: "- Wave\nAxe",
			testEnvironments: "* Firefox",
			technologies: "- HTML\nCSS",
		});
		expect(result.error?.issues.map((i) => [i.path, i.message])).toEqual([
			[["technologies"], "Le format est invalide"],
			[["usedTools"], "Le format est invalide"],
			[["testEnvironments"], "Le format est invalide"],
		]);
	});

	it("bounds each list like the server: 50 items of 300 characters", () => {
		const items = (count: number, item = "Firefox") =>
			Array.from({ length: count }, (_, i) => `- ${item} ${i}`).join("\n");
		const tools = (testEnvironments: string) =>
			auditTools.safeParse({
				rgaa_version: "rgaa_4",
				usedTools: "- Wave",
				testEnvironments,
				technologies: "- HTML",
			});

		expect(tools(items(50)).success).toBe(true);
		expect(
			tools(items(51)).error?.issues.map((i) => [i.path, i.message]),
		).toEqual([[["testEnvironments"], "50 éléments maximum"]]);
		expect(
			tools(items(1, "x".repeat(300))).error?.issues.map((i) => [
				i.path,
				i.message,
			]),
		).toEqual([[["testEnvironments"], "300 caractères maximum par élément"]]);
	});

	it("an RGAA 5 audit only checks the test environments, its hidden lists never", () => {
		expect(
			auditTools.safeParse({
				rgaa_version: "rgaa_5",
				usedTools: "WAVE\nAxe",
				testEnvironments: "- Firefox",
				technologies: "HTML",
			}).success,
		).toBe(true);
		expect(
			auditTools
				.safeParse({
					rgaa_version: "rgaa_5",
					usedTools: "",
					testEnvironments: "",
					technologies: "",
				})
				.error?.issues.map((i) => i.path),
		).toEqual([["testEnvironments"]]);
	});
});

describe("auditToGeneralValues", () => {
	it("falls back to defaults when the audit group is absent", () => {
		expect(auditToGeneralValues(null as unknown as Audit)).toEqual(
			auditGeneralDefaultValues,
		);
	});

	it("formats the persisted date for the date input", () => {
		const values = auditToGeneralValues({
			isRealised: true,
			date: "2026-06-01T12:00:00.000Z",
			realisedBy: "DINUM",
			rgaa_version: "rgaa_5",
			rate: 80,
		} as Audit);
		expect(values.date).toBe("2026-06-01");
		expect(values.rgaa_version).toBe("rgaa_5");
	});

	it("always selects rgaa_5 for a mobile app", () => {
		expect(
			auditToGeneralValues(
				{ isRealised: true, rgaa_version: "rgaa_4" } as Audit,
				"mobile_app",
			).rgaa_version,
		).toBe("rgaa_5");
		expect(
			auditToGeneralValues({ rgaa_version: "rgaa_4" } as Audit, "website")
				.rgaa_version,
		).toBe("rgaa_4");
	});

	it("falls back to rgaa_4 for an unknown persisted version", () => {
		expect(
			auditToGeneralValues({ rgaa_version: "rgaa_99" } as unknown as Audit)
				.rgaa_version,
		).toBe("rgaa_4");
	});
});

describe("auditToToolsValues", () => {
	it("lists persisted rows as a bullet list, known values by their label", () => {
		const values = auditToToolsValues({
			usedTools: [{ name: "wave" }, { name: "Mon outil" }],
			testEnvironments: [{ name: "voiceover_safari" }],
		} as unknown as Audit);
		expect(values.usedTools).toMatch(/^- .+\n- Mon outil$/);
		expect(values.usedTools).not.toContain("- wave");
		expect(values.testEnvironments).toMatch(/^- .+$/);
	});
});

describe("auditToolsToPatch", () => {
	it("saves the list lines as rows, known labels as their stored value", () => {
		const audit = {
			usedTools: [{ name: "wave" }, { name: "Mon outil" }],
			testEnvironments: [{ name: "voiceover_safari" }],
			technologies: [{ name: "HTML5" }, { name: "CSS" }],
		} as unknown as Audit;
		expect(auditToToolsValues(audit).technologies).toBe("- HTML5\n- CSS");
		expect(auditToolsToPatch(auditToToolsValues(audit))).toEqual({
			usedTools: ["wave", "Mon outil"],
			testEnvironments: ["voiceover_safari"],
			technologies: ["HTML5", "CSS"],
		});
	});

	it("leaves an invalid list out of the patch", () => {
		expect(
			auditToolsToPatch({
				rgaa_version: "rgaa_4",
				usedTools: "Wave",
				testEnvironments: "- Firefox",
				technologies: "HTML",
			}),
		).toEqual({
			usedTools: undefined,
			testEnvironments: ["Firefox"],
			technologies: undefined,
		});
	});

	it("an RGAA 5 audit only saves its test environments", () => {
		expect(
			auditToolsToPatch({
				rgaa_version: "rgaa_5",
				usedTools: "- Wave",
				testEnvironments: "- Firefox",
				technologies: "- HTML",
			}),
		).toEqual({ testEnvironments: ["Firefox"] });
	});
});
