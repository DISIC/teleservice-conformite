import { fr } from "@codegouvfr/react-dsfr";
import { Button } from "@codegouvfr/react-dsfr/Button";
import Contract from "@codegouvfr/react-dsfr/picto/Contract";
import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import Head from "next/head";
import { useRef } from "react";
import { tss } from "tss-react";
import { DECLARATION_FAQ } from "~/components/ui/emptyStateFaq";
import {
	type DeclarationAction,
	useDeclarationColumns,
} from "~/components/declaration/tableColumns";
import { PageHeading } from "~/components/layout/PageHeading";
import {
	CreateDeclarationModal,
	type CreateDeclarationModalActions,
} from "~/components/modal/CreateDeclarationModal";
import EmptyState from "~/components/ui/EmptyState";
import Table from "~/components/ui/Table";
import { loadEntityForPage } from "~/lib/server-guards";
import { listEntityDeclarationRows } from "~/server/api/routers/declaration/service";
import type { DeclarationRow } from "~/server/api/utils/payload-helper";
import { pageTitle } from "~/lib/serviceName";

interface EntityDeclarationsPageProps {
	entityName: string;
	declarations: DeclarationRow[];
}

const NUMBER_PER_PAGE = 10;

const ACTIONS: DeclarationAction[] = ["view"];

export default function EntityDeclarationsPage({
	entityName,
	declarations,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
	const { classes } = useStyles();

	const createModalActions = useRef<CreateDeclarationModalActions>(null);

	const columns = useDeclarationColumns({
		rowLink: false,
		actions: ACTIONS,
	});

	return (
		<>
			<Head>
				<title>{pageTitle("Toutes les déclarations de l’organisation")}</title>
			</Head>
			<PageHeading
				title="Toutes les déclarations de l’organisation"
				pictogram={<Contract fontSize="3.5rem" />}
				entityName={entityName}
				actions={
					<Button
						iconId="ri-download-line"
						onClick={() => createModalActions.current?.open()}
					>
						Déposer une déclaration
					</Button>
				}
			/>
			<div className={fr.cx("fr-container")}>
				<div className={classes.main}>
					{declarations.length ? (
						<Table
							caption="Liste des déclarations d’accessibilité de l’organisation"
							columns={columns}
							data={declarations}
							numberPerPage={NUMBER_PER_PAGE}
						/>
					) : (
						<EmptyState
							pictogram={<Contract fontSize="4rem" />}
							title="Votre organisation n’a déposé aucune déclaration"
							description={`Retrouvez ici toutes les déclarations créées dans votre organisation ${entityName}`}
							faq={DECLARATION_FAQ}
							ctaProps={{
								onClick: () => createModalActions.current?.open(),
								children: "Déposer une déclaration",
								iconId: "ri-download-line",
							}}
						/>
					)}
				</div>
			</div>
			<CreateDeclarationModal ref={createModalActions} />
		</>
	);
}

const useStyles = tss.withName({ EntityDeclarationsPage }).create({
	main: {
		paddingBlock: fr.spacing("12v"),
		display: "flex",
		flexDirection: "column",
		gap: fr.spacing("6v"),
	},
});

export const getServerSideProps = (async (context) => {
	const { payload, session, entity } = await loadEntityForPage(context);

	if (!session) return { redirect: { destination: "/", permanent: false } };
	if (!entity)
		return {
			redirect: { destination: "/dashboard/declarations", permanent: false },
		};

	return {
		props: {
			entityName: entity.name,
			declarations: await listEntityDeclarationRows(payload, entity.id),
		},
	};
}) satisfies GetServerSideProps<EntityDeclarationsPageProps>;
