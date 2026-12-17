import { describe, expect, it } from "vitest";
import { getFieldState } from "~/forms/context";

describe("getFieldState", () => {
	it("shows a message reported by several validators once", () => {
		const duplicate = {
			message: "Une déclaration a déjà été déposée pour ce site",
		};
		expect(
			getFieldState({
				isTouched: true,
				errors: [duplicate, duplicate, { message: "Champ requis" }],
			}),
		).toEqual({
			state: "error",
			stateRelatedMessage:
				"Une déclaration a déjà été déposée pour ce site, Champ requis",
		});
	});

	it("hides errors until the field is touched", () => {
		expect(
			getFieldState({
				isTouched: false,
				errors: [{ message: "Champ requis" }],
			}),
		).toEqual({ state: "default", stateRelatedMessage: "" });
	});
});
