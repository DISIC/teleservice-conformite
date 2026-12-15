import { fr } from "@codegouvfr/react-dsfr";
import { Alert } from "@codegouvfr/react-dsfr/Alert";
import { keepPreviousData } from "@tanstack/react-query";
import { Button } from "@codegouvfr/react-dsfr/Button";
import Contract from "@codegouvfr/react-dsfr/picto/Contract";
import type { GetServerSideProps } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { useCallback, useEffect, useRef, useState } from "react";
import { tss } from "tss-react";
import { declarationPagePath } from "~/domain/declaration/pagePath";
import { useDeclarationColumns } from "~/components/declaration/tableColumns";
import { PageHeading } from "~/components/layout/PageHeading";
import {
	CreateDeclarationModal,
	type CreateDeclarationModalActions,
} from "~/components/modal/CreateDeclarationModal";
import { DECLARATION_FAQ } from "~/components/ui/emptyStateFaq";
import EmptyState from "~/components/ui/EmptyState";
import Table from "~/components/ui/Table";
import { api } from "~/lib/api";
import { loadEntityForPage } from "~/lib/server-guards";
import type { Entity } from "~/payload/payload-types";
import {
	type DeclarationsPage as DeclarationsPageData,
	listOwnedDeclarations,
} from "~/server/api/routers/declaration/service";
import { pageTitle } from "~/lib/serviceName";

interface DeclarationsPageProps {
	firstPage: DeclarationsPageData;
	entity: Entity | null;
}

type AlertDetailsProps = {
	description?: string;
	severity: "info" | "success" | "warning" | "error";
};

export default function DeclarationsPage(props: DeclarationsPageProps) {
	const { firstPage, entity } = props;
	const { classes } = useStyles();
	const router = useRouter();
	const [page, setPage] = useState(1);

	const { data } = api.declaration.list.useQuery(
		{ page },
		{ enabled: page > 1, placeholderData: keepPreviousData },
	);
	const declarations = page === 1 ? firstPage : (data ?? firstPage);

	const createModalActions = useRef<CreateDeclarationModalActions>(null);
	const alertRef = useRef<HTMLDivElement>(null);
	const [showAlert, setShowAlert] = useState<boolean>(false);
	const [alertDetails, setAlertDetails] = useState<AlertDetailsProps>({
		description: "",
		severity: "info",
	});

	const showDeclarationAlert = useCallback(
		({ description, severity }: AlertDetailsProps) => {
			setAlertDetails({ description, severity });
			setShowAlert(true);
		},
		[],
	);

	const onCopySuccess = useCallback(
		(declarationName: string) =>
			showDeclarationAlert({
				description: `Lien de la déclaration ${declarationName} copié dans le presse-papier`,
				severity: "success",
			}),
		[showDeclarationAlert],
	);

	const columns = useDeclarationColumns({
		rowLink: true,
		onCopySuccess,
	});

	useEffect(() => {
		if (showAlert) alertRef.current?.focus();
	}, [showAlert, alertDetails]);

	// Entry point for "Déposer une déclaration" from outside the list, where the modal cannot live.
	useEffect(() => {
		if (router.query.create !== "true") return;

		createModalActions.current?.open();
		const { create: _create, ...query } = router.query;
		router.replace({ query }, undefined, { shallow: true });
	}, [router, createModalActions]);

	useEffect(() => {
		const { deleted, ...query } = router.query;
		if (typeof deleted !== "string") return;

		void router.replace({ query }, undefined, { shallow: true }).then(() =>
			showDeclarationAlert({
				description: `La déclaration « ${deleted} » a bien été supprimée.`,
				severity: "success",
			}),
		);
	}, [router, showDeclarationAlert]);

	return (
		<>
			<Head>
				<title>{pageTitle("Mes déclarations")}</title>
			</Head>
			<PageHeading
				title="Mes déclarations d’accessibilité"
				pictogram={<Contract fontSize="3.5rem" />}
				entityName={entity?.name}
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
				<section id="declarations-page" className={classes.main}>
					{showAlert && (
						<div className={classes.alertWrapper} ref={alertRef} tabIndex={-1}>
							<Alert
								small
								severity={alertDetails.severity}
								description={alertDetails?.description ?? ""}
								closable
								isClosed={!showAlert}
								onClose={() => setShowAlert(false)}
							/>
						</div>
					)}
					{declarations.totalDocs ? (
						<Table
							caption="Liste de mes déclarations d’accessibilité"
							columns={columns}
							data={declarations.docs}
							numberPerPage={declarations.limit}
							pagination={{
								pageCount: declarations.totalPages,
								page: declarations.page,
								onPageChange: setPage,
							}}
							getRowHref={(row) => declarationPagePath(row, "details")}
						/>
					) : (
						<EmptyState
							title="Déposez votre première déclaration d’accessibilité"
							description="Durée de complétion estimée : entre 6 et 15 minutes"
							pictogram={<Contract fontSize="4rem" />}
							faq={DECLARATION_FAQ}
							ctaProps={{
								onClick: () => createModalActions.current?.open(),
								children: "Déposer une déclaration",
								iconId: "ri-download-line",
							}}
						/>
					)}
				</section>
			</div>
			<CreateDeclarationModal ref={createModalActions} />
		</>
	);
}

const useStyles = tss.withName({ DeclarationsPage }).create({
	main: {
		paddingBlock: fr.spacing("12v"),
	},
	alertWrapper: {
		width: "100%",
		display: "flex",
		"& div": {
			width: "100%",
		},
		marginBottom: fr.spacing("6v"),
		animation: "fadeIn 0.25s ease-in-out",
	},
});

export const getServerSideProps = (async (context) => {
	const { payload, session, entity } = await loadEntityForPage(context);

	if (!session) return { redirect: { destination: "/", permanent: false } };

	const firstPage = await listOwnedDeclarations(
		payload,
		Number(session.user.id),
	);

	return { props: { firstPage, entity } };
}) satisfies GetServerSideProps<DeclarationsPageProps>;
