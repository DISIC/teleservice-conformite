import { describe, expect, it } from "vitest";
import {
	formatRate,
	getAuditConformity,
} from "~/domain/declaration/conformity";

const realised = (rate: number) => ({
	isRealised: true,
	rate,
	hasBlockingElements: false,
});

describe("getAuditConformity", () => {
	it("is non conforme below 50 %", () => {
		expect(getAuditConformity(realised(49))).toEqual({
			label: "Non conforme",
			severity: "error",
		});
	});

	it("is partiellement conforme from 50 to 99 %, shown as new", () => {
		expect(getAuditConformity(realised(50)).severity).toBe("new");
		expect(getAuditConformity(realised(99))).toEqual({
			label: "Partiellement conforme",
			severity: "new",
		});
	});

	it("is conforme at 100 %", () => {
		expect(getAuditConformity(realised(100))).toEqual({
			label: "Conforme",
			severity: "success",
		});
	});

	it("is non conforme without an audit, whatever the rate", () => {
		expect(
			getAuditConformity({ ...realised(100), isRealised: false }).label,
		).toBe("Non conforme");
	});

	it("is non conforme once the audit reported blocking elements", () => {
		expect(
			getAuditConformity({ ...realised(100), hasBlockingElements: true }).label,
		).toBe("Non conforme");
	});
});

describe("formatRate", () => {
	it("uses a decimal comma and a space before the percent sign", () => {
		expect(formatRate(12.5)).toBe("12,5 %");
		expect(formatRate(100)).toBe("100 %");
	});
});
