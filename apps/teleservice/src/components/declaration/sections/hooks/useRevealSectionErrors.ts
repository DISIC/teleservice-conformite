import type { AnyFormApi, StandardSchemaV1 } from "@tanstack/react-form";
import { useRouter } from "next/router";
import { useEffect } from "react";
import type { SourceModeValue } from "~/domain/declaration/sourceMode";
import { overLongFieldNames } from "~/forms/formOptions";

// After a deposit attempt, or when arriving from the error summary (`field` param),
// reveal every error in the Section, not only the focused field.
export function useRevealSectionErrors(
	form: AnyFormApi,
	depositAttempted: boolean,
	/** A Library Section mounts its fields only in custom mode, so re-reveal when the body swaps. */
	bodyMode: SourceModeValue | null,
	schema: StandardSchemaV1<unknown, unknown>,
) {
	const router = useRouter();
	const fieldParam =
		typeof router.query.field === "string" ? router.query.field : null;

	const reveal = depositAttempted || fieldParam !== null;

	useEffect(() => {
		if (!reveal) return;
		// Fields mounted in this same commit reset their meta on mount, so touch them a tick later.
		const id = setTimeout(() => {
			void form.validate("submit");
			for (const name of Object.keys(form.fieldInfo)) {
				form.setFieldMeta(name, (meta) => ({ ...meta, isTouched: true }));
			}
		}, 0);
		return () => clearTimeout(id);
	}, [reveal, form, bodyMode]);

	// Saved values over a length bound (older or imported rows) are revealed on
	// mount, or the refused autosave would look like a silent failure.
	useEffect(() => {
		if (reveal) return;
		const overLong = overLongFieldNames(schema, form.state.values);
		if (overLong.length === 0) return;
		const id = setTimeout(() => {
			void form.validate("submit");
			for (const name of overLong.filter((name) => name in form.fieldInfo)) {
				form.setFieldMeta(name, (meta) => ({ ...meta, isTouched: true }));
			}
		}, 0);
		return () => clearTimeout(id);
	}, [reveal, form, bodyMode, schema]);
}
