import type { KeyboardEvent } from "react";
import { type DefaultFieldProps, useFieldContext } from "~/forms/context";
import { BULLET_PREFIX, parseBulletList } from "~/forms/rules";
import { ReadOnlyField } from "./ReadOnlyField";
import { TextField } from "./TextField";

interface BulletListFieldProps extends DefaultFieldProps {
	label: string;
	hintText?: string;
}

/** A textarea holding a "- item" list: it starts with a bullet and Enter opens the next one. */
export function BulletListField(props: BulletListFieldProps) {
	const { readOnlyField, label, ...rest } = props;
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

	const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
		const typesFirstChar =
			value.trim() === "" &&
			e.key.length === 1 &&
			!e.ctrlKey &&
			!e.metaKey &&
			!e.altKey;
		if (typesFirstChar) {
			e.preventDefault();
			const textArea = e.currentTarget;
			const next = `${BULLET_PREFIX}${e.key}`;
			field.setValue(next);
			requestAnimationFrame(() =>
				textArea.setSelectionRange(next.length, next.length),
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
				placeholder: BULLET_PREFIX,
				onKeyDown,
			}}
		/>
	);
}
