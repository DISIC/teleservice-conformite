import { formOptions, type StandardSchemaV1 } from "@tanstack/react-form";
import { isLengthBoundMessage } from "~/forms/rules";

// Parse-on-submit validation against the section's Zod schema.
export function submitFormOptions<TValues>(
	defaultValues: TValues,
	schema: StandardSchemaV1<TValues, unknown>,
) {
	return formOptions({
		defaultValues,
		validators: {
			onSubmit: ({ formApi }) => formApi.parseValuesWithSchema(schema),
		},
	});
}

// Validates on every change so a field reveals and clears its error live as the
// declarant types; sequential sections persist via debounced autosave, not submit.
export function changeFormOptions<TValues>(
	defaultValues: TValues,
	schema: StandardSchemaV1<TValues, unknown>,
) {
	return formOptions({
		defaultValues,
		validators: {
			onChange: ({ formApi }) => formApi.parseValuesWithSchema(schema),
		},
	});
}

// A Section form's validation trigger follows the editing mode: live onChange
// while sequential autosave persists, parse-on-submit in standalone.
export function sectionFormOptions<TValues>(
	isSequential: boolean,
	defaultValues: TValues,
	schema: StandardSchemaV1<TValues, unknown>,
) {
	return isSequential
		? changeFormOptions(defaultValues, schema)
		: submitFormOptions(defaultValues, schema);
}

// Coalesces a burst of keystrokes into a single save.
export const AUTOSAVE_DEBOUNCE_MS = 1500;

type IssuePath = ReadonlyArray<PropertyKey | { key: PropertyKey }> | undefined;

const fieldName = (path: IssuePath) =>
	(path ?? [])
		.map((segment) => (typeof segment === "object" ? segment.key : segment))
		.reduce<string>(
			(name, key) =>
				typeof key === "number"
					? `${name}[${key}]`
					: name
						? `${name}.${String(key)}`
						: String(key),
			"",
		);

/** Fields whose saved value already breaks a length bound: every save of the
 *  Section is refused until they are shortened, so they show their error at once. */
export function overLongFieldNames<TValues>(
	schema: StandardSchemaV1<TValues, unknown>,
	values: TValues,
): string[] {
	const result = schema["~standard"].validate(values);
	if (result instanceof Promise || !result.issues) return [];
	return [
		...new Set(
			result.issues
				.filter((issue) => isLengthBoundMessage(issue.message))
				.map((issue) => fieldName(issue.path)),
		),
	];
}
