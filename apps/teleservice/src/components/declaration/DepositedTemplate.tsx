import { useState } from "react";
import MarkdownToJsx from "~/components/declaration/MarkdownToJsx";
import type { DepositedDeclaration } from "~/domain/declaration/deposited/snapshot";
import { buildDepositedMarkdown } from "~/domain/declaration/deposited/markdown";

export { extractDeclarationContentToDeposit } from "~/domain/declaration/deposited/snapshot";

export type DepositedTemplateMode = "preview" | "deposited";

type DepositedTemplateProps = {
	declaration: DepositedDeclaration;
	mode?: DepositedTemplateMode;
	today?: Date;
};

export default function DepositedTemplate({
	declaration,
	mode = "deposited",
	today,
}: DepositedTemplateProps) {
	const [now] = useState(() => new Date());
	return (
		<MarkdownToJsx
			content={buildDepositedMarkdown(declaration, { today: today ?? now })}
			mode={mode}
		/>
	);
}
