import { describe, expect, it } from "vitest";
import { auditNonConformities } from "~/forms/audit/auditSchema";
import { declarationGeneral } from "~/forms/declaration/declarationSchema";
import { overLongFieldNames } from "~/forms/formOptions";
import { LONG_TEXT_MAX, SHORT_TEXT_MAX } from "~/forms/rules";

describe("overLongFieldNames", () => {
	it("names only the fields over a length bound", () => {
		expect(
			overLongFieldNames(auditNonConformities, {
				hasBlockingElements: true,
				blockingElements: "",
				nonCompliantElements: "x".repeat(LONG_TEXT_MAX + 1),
				optionalElements: "",
				disproportionnedCharge: "",
			}),
		).toEqual(["nonCompliantElements"]);
	});

	it("names a nested field by its form path", () => {
		expect(
			overLongFieldNames(declarationGeneral, {
				general: { name: "n".repeat(SHORT_TEXT_MAX + 1) },
			} as never),
		).toContain("general.name");
	});
});
