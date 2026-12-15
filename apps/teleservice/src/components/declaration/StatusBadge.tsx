import { Badge } from "@codegouvfr/react-dsfr/Badge";
import { useState } from "react";
import type { Declaration } from "~/payload/payload-types";
import { getObsolescence } from "~/domain/declaration/obsolescence";
import { getDeclarationStatus, type Status } from "~/domain/declaration/status";

const STATUS_PRESENTATION: Record<
	Status,
	{ label: string; severity?: "info" | "success" }
> = {
	draft: { label: "Brouillon" },
	deposited: { label: "Déposée", severity: "info" },
	published: { label: "Publiée", severity: "success" },
};

type StatusBadgeProps = {
	declaration: Pick<
		Declaration,
		"depositedContent" | "deposited_at" | "link_verified_at"
	>;
};

// Obsolète replaces the Status badge; Bientôt obsolète keeps it and is signalled next to the badge.
export function StatusBadge({ declaration }: StatusBadgeProps) {
	const [now] = useState(() => new Date());
	if (getObsolescence(declaration, now) === "obsolete") {
		return (
			<Badge as="span" small severity="error">
				Obsolète
			</Badge>
		);
	}
	const { label, severity } =
		STATUS_PRESENTATION[getDeclarationStatus(declaration)];
	return (
		<Badge as="span" noIcon small severity={severity}>
			{label}
		</Badge>
	);
}
