"use client";

import { fr } from "@codegouvfr/react-dsfr";
import { Download } from "@codegouvfr/react-dsfr/Download";
import CallOut, { type CallOutProps } from "@codegouvfr/react-dsfr/CallOut";

interface DownloadCardProps {
	id: string;
	title: string;
	downloadProps: {
		label: string;
		detail: string;
		href: string;
	}[];
	callOutProps?: Omit<CallOutProps, "children"> & { description: string };
}

export default function DownloadCard({
	id,
	title,
	downloadProps,
	callOutProps,
}: DownloadCardProps) {
	const { description, ...callOut } = callOutProps ?? {};

	return (
		<div>
			<h2 id={id} className={fr.cx("fr-h4")}>
				{title}
			</h2>
			{callOutProps && <CallOut {...callOut}>{description}</CallOut>}
			{downloadProps && (
				<ul>
					{downloadProps.map(({ label, detail, href }) => (
						<li key={href + label}>
							<Download details={detail} label={label} linkProps={{ href }} />
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
