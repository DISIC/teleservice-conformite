import type { KeyboardEvent } from "react";
import { type DefaultFieldProps, useFieldContext } from "~/forms/context";
import { BULLET_PREFIX, parseBulletList, toBulletList } from "~/forms/rules";
import { ReadOnlyField } from "./ReadOnlyField";
import { TextField } from "./TextField";

interface BulletListFieldProps extends DefaultFieldProps {
	label: string;
	hintText?: string;
	examples: readonly string[];
}

const BULLET_KEYS = new Set(["-", "•", "–", "—"]);

export function BulletListField(props: BulletListFieldProps) {
	const { readOnlyField, label, examples, ...rest } = props;
	const field = useFieldContext<string>();
	const value = field.state.value ?? "";
	const items = parseBulletList(value);

	if (readOnlyField) {
		return (
			<ReadOnlyField
				label={label}
				value={items?.length === 0 ? "" : (items ?? value.split("\n"))}
				placeholder="Non renseigné"
			/>
		);
	}

	// The bullet appears on the first keystroke, not on focus: crossing an empty field must not save it.
	const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.nativeEvent.isComposing) return;
		const typesFirstChar =
			value.trim() === "" &&
			e.key.length === 1 &&
			!e.ctrlKey &&
			!e.metaKey &&
			!e.altKey;
		if (typesFirstChar) {
			e.preventDefault();
			field.setValue(
				BULLET_KEYS.has(e.key) ? BULLET_PREFIX : `${BULLET_PREFIX}${e.key}`,
			);
			return;
		}
		if (e.key !== "Enter") return;
		e.preventDefault();
		const textArea = e.currentTarget;
		const { selectionStart, selectionEnd } = textArea;
		const caret = selectionStart + 1 + BULLET_PREFIX.length;
		field.setValue(
			`${value.slice(0, selectionStart)}\n${BULLET_PREFIX}${value.slice(selectionEnd)}`,
		);
		requestAnimationFrame(() => textArea.setSelectionRange(caret, caret));
	};

	return (
		<TextField
			{...rest}
			label={label}
			textArea
			nativeTextAreaProps={{
				rows: 4,
				placeholder: toBulletList(examples),
				onKeyDown,
			}}
		/>
	);
}
