import { fr } from "@codegouvfr/react-dsfr";
import { tss } from "tss-react";
import { UrlText } from "~/components/ui/UrlText";
import type { Schema } from "~/payload/payload-types";

export function SchemaItemBody({ item }: { item: Schema }) {
	const { classes } = useStyles();

	return (
		<>
			{item.url && (
				<p className={classes.url}>
					<UrlText url={item.url} />
				</p>
			)}
			<dl className={classes.entries}>
				<div className={classes.entry}>
					<dt className={classes.entryLabel}>Plans d’actions associés</dt>
					<dd className={classes.entryValue}>
						{item.actionPlanUrls?.length ? (
							<ul className={classes.planList}>
								{item.actionPlanUrls.map((plan, index) => (
									<li key={plan.id ?? index}>
										<span>{plan.name || `Plan d’actions ${index + 1}`}</span>
										{plan.url && <UrlText url={plan.url} />}
									</li>
								))}
							</ul>
						) : (
							"Non"
						)}
					</dd>
				</div>
			</dl>
		</>
	);
}

const useStyles = tss.withName({ SchemaItemBody }).create({
	entry: {
		display: "flex",
		flexDirection: "column",
		gap: fr.spacing("2v"),
	},
	entryLabel: {
		fontWeight: 700,
		color: fr.colors.decisions.text.label.grey.default,
	},
	entryValue: {
		margin: 0,
		paddingLeft: 0,
		color: fr.colors.decisions.text.label.grey.default,
		"& a": {
			color: fr.colors.decisions.text.actionHigh.blueFrance.default,
		},
	},
	url: {
		margin: 0,
		"& a": {
			color: fr.colors.decisions.text.actionHigh.blueFrance.default,
		},
	},
	entries: {
		margin: 0,
		padding: 0,
	},
	planList: {
		margin: 0,
		"& > li": {
			width: "fit-content",
			paddingBottom: 0,
		},
		"& > li > a": {
			display: "block",
			width: "fit-content",
		},
		"& > li + li": {
			marginTop: fr.spacing("4v"),
		},
	},
});
