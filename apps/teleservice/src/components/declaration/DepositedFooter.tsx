import { Footer } from "@codegouvfr/react-dsfr/Footer";
import Link from "next/link";
import { tss } from "tss-react";
import { SERVICE_NAME } from "~/lib/serviceName";

// The public page describes the document: no téléservice accessibility or display settings.
export function DepositedFooter() {
	const { classes } = useStyles();

	return (
		<Footer
			id="footer"
			homeLinkProps={{
				href: "/",
				title: `République française, Accueil ${SERVICE_NAME}`,
			}}
			accessibility="non compliant"
			contentDescription={
				<>
					Cette déclaration a été générée par le{" "}
					<Link href="/">téléservice de déclaration d’accessibilité</Link>.
				</>
			}
			classes={{ bottomList: classes.hidden }}
		/>
	);
}

const useStyles = tss.withName({ DepositedFooter }).create({
	hidden: {
		display: "none",
	},
});
