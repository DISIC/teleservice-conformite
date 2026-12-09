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

	if (readOnlyField) {
		return (
			<ReadOnlyField
				label={label}
				value={parseBulletList(value) ?? value.split("\n")}
			/>
		);
	}

	const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key !== "Enter" || e.shiftKey) return;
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
				onFocus: () => {
					if (value.trim() === "") field.setValue(BULLET_PREFIX);
				},
				onKeyDown,
			}}
		/>
	);
}
