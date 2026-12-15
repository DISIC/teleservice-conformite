import { fr } from "@codegouvfr/react-dsfr";
import type { GetServerSideProps } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useMemo, useState } from "react";
import { tss } from "tss-react";
import { ErrorSummary } from "~/components/declaration/sections/ErrorSummary";
import { SideMenu } from "~/components/declaration/SideMenu";
import { DeclarationHeading } from "~/components/declaration/DeclarationHeading";
import { StateNotice } from "~/components/declaration/StateNotice";
import { DepositSuccess } from "~/components/declaration/DepositSuccess";
import { extractDeclarationContentToDeposit } from "~/domain/declaration/deposited/snapshot";
import { isToCompleteRevealed } from "~/domain/declaration/state";
import { ToCompleteGuidance } from "~/components/declaration/ToCompleteGuidance";
import { ObsolescenceInterstitial } from "~/components/declaration/ObsolescenceInterstitial";
import {
	getDeclarationStatus,
	getEditingMode,
} from "~/domain/declaration/status";
import { SectionContent } from "~/components/declaration/sections/Content";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";
import {
	type NotFoundProps,
	orNotFound,
} from "~/components/layout/NotFoundPage";
import { api } from "~/lib/api";
import { parseSectionFromQuery, SECTIONS } from "~/domain/declaration/sections";
import { getObsolescence } from "~/domain/declaration/obsolescence";
import { validateDeclaration } from "~/domain/declaration/validate";
import { PendingSourceModesProvider } from "~/components/declaration/sections/PendingSourceModes";
import type {
	LibrarySectionKind,
	PendingSourceModes,
	SourceModeValue,
} from "~/domain/declaration/sourceMode";
import {
	type DeclarationProps,
	guardDeclaration,
	type LibraryProps,
	type VisitProps,
} from "~/lib/server-guards";
import { pageTitle } from "~/lib/serviceName";
import { useScopedState } from "~/hooks/useScopedState";

const NO_PENDING_MODES: PendingSourceModes = {};

type DeclarationPageProps = DeclarationProps &
	Partial<LibraryProps> &
	Partial<VisitProps>;

function DeclarationPage({
	declaration: initialDeclaration,
	libraryContacts,
	librarySchemas,
	hasVisitedBefore,
}: DeclarationPageProps) {
	const router = useRouter();
	const apiUtils = api.useUtils();
	// Seed the SSR-fetched Library lists into the query cache before the sections
	// render, so the source-mode radio knows Library availability at first paint.
	useState(() => {
		apiUtils.library.listContacts.setData(undefined, libraryContacts ?? []);
		apiUtils.library.listSchemas.setData(undefined, librarySchemas ?? []);
	});
	const { section: sectionQuery, field: fieldQuery } = router.query;
	const currentSection = parseSectionFromQuery(sectionQuery);
	const [declaration, setDeclaration] =
		useState<PopulatedDeclaration>(initialDeclaration);
	const { classes } = useStyles();

	const status = getDeclarationStatus(declaration);
	const editingMode = getEditingMode(status);
	const showToComplete = isToCompleteRevealed(
		editingMode,
		!!hasVisitedBefore,
		declaration.fromSource !== "manual",
	);

	// The interstitial gates an unchanged, ageing deposit until the declarant
	// starts updating it; once the row is Modifiée they are already acting.
	const [now] = useState(() => new Date());
	const obsolescence = getObsolescence(declaration, now);
	const [updateRevealed, setUpdateRevealed] = useState(false);
	const showInterstitial =
		obsolescence !== "valid" &&
		declaration.status !== "undeposited" &&
		!updateRevealed;

	// Set once "Déposer la déclaration" succeeds: the confirmation replaces the form at the same URL.
	const [depositedAt, setDepositedAt] = useState<Date | null>(null);

	// Set by the deposit gate; from then on the error summary re-derives on every save.
	const [depositAttempted, setDepositAttempted] = useScopedState(
		declaration.id,
		false,
	);
	const onDepositAttempt = () => setDepositAttempted(() => true);

	const [pendingSourceModes, updatePendingSourceModes] = useScopedState(
		declaration.id,
		NO_PENDING_MODES,
	);
	const pendingSourceModesValue = useMemo(
		() => ({
			pending: pendingSourceModes,
			setPending: (kind: LibrarySectionKind, value: SourceModeValue | null) =>
				updatePendingSourceModes(({ [kind]: _previous, ...rest }) =>
					value ? { ...rest, [kind]: value } : rest,
				),
		}),
		[pendingSourceModes, updatePendingSourceModes],
	);
	const declarationErrors = useMemo(
		() =>
			depositAttempted
				? validateDeclaration(declaration, pendingSourceModes)
				: [],
		[depositAttempted, declaration, pendingSourceModes],
	);

	// Focus the errored field on first mount, then drop the param so it neither
	// lingers in the URL nor re-fires on later re-renders.
	useEffect(() => {
		if (typeof fieldQuery !== "string") return;

		const input = document.querySelector<HTMLElement>(`[name="${fieldQuery}"]`);
		if (input) {
			input.focus({ preventScroll: true });
			input.scrollIntoView({ behavior: "smooth", block: "center" });
		}

		const { field: _field, ...query } = router.query;
		router.replace({ query }, undefined, { shallow: true, scroll: false });
	}, [fieldQuery, currentSection, router]);

	const declarationTitle = `Déclaration de ${declaration.name}`;
	const heading = (
		<>
			<Head>
				<title>
					{showInterstitial
						? pageTitle(declarationTitle)
						: pageTitle(SECTIONS[currentSection].title, declarationTitle)}
				</title>
			</Head>
			<DeclarationHeading declaration={declaration} />
		</>
	);

	if (depositedAt) {
		return (
			<>
				{heading}
				<section
					id="declaration-deposited"
					className={fr.cx("fr-container", "fr-mt-10v")}
				>
					<DepositSuccess
						declaration={declaration}
						audit={
							extractDeclarationContentToDeposit(declaration, { depositedAt })
								.audit
						}
					/>
				</section>
			</>
		);
	}

	if (showInterstitial) {
		return (
			<>
				{heading}
				<section
					id="declaration-page"
					className={fr.cx("fr-container", "fr-mt-10v")}
				>
					<ObsolescenceInterstitial
						declaration={declaration}
						obsolescence={obsolescence}
						onUpdate={() => setUpdateRevealed(true)}
					/>
				</section>
			</>
		);
	}

	return (
		<>
			{heading}
			<section
				id="declaration-page"
				className={fr.cx("fr-container", "fr-mt-10v")}
			>
				<ToCompleteGuidance show={showToComplete}>
					<PendingSourceModesProvider value={pendingSourceModesValue}>
						<StateNotice
							declaration={declaration}
							onDepositAttempt={onDepositAttempt}
							onReverted={() => router.reload()}
							onDeposited={setDepositedAt}
						/>

						<div className={classes.tabContent}>
							{declarationErrors.length > 0 && (
								<div className={classes.errorSummaryWrapper}>
									<ErrorSummary
										declarationId={declaration.id}
										errors={declarationErrors}
									/>
								</div>
							)}
							<div
								className={fr.cx("fr-grid-row", "fr-grid-row--gutters")}
								role="presentation"
							>
								<aside className={fr.cx("fr-col-12", "fr-col-md-4")}>
									<SideMenu
										declaration={declaration}
										currentSection={currentSection}
									/>
								</aside>
								<div className={fr.cx("fr-col-12", "fr-col-md-8")}>
									<SectionContent
										declaration={declaration}
										currentSection={currentSection}
										onDeclarationChange={setDeclaration}
										mode={editingMode}
										onDepositAttempt={onDepositAttempt}
										depositAttempted={depositAttempted}
									/>
								</div>
							</div>
						</div>
					</PendingSourceModesProvider>
				</ToCompleteGuidance>
			</section>
		</>
	);
}

const useStyles = tss.withName({ DeclarationPage }).create({
	errorSummaryWrapper: {
		marginBottom: fr.spacing("6v"),
	},
	aiBannerWrapper: {
		marginBottom: fr.spacing("6v"),
	},
	emptyStateContainer: {
		display: "flex",
		flexDirection: "row",
		alignItems: "center",
		gap: fr.spacing("8v"),
		backgroundColor: fr.colors.decisions.background.open.blueFrance.default,
		padding: fr.spacing("6v"),
		"& > div": {
			"& p:last-child": {
				marginBottom: 0,
			},
		},
	},
	tabContent: {
		paddingTop: fr.spacing("6v"),
		paddingBottom: fr.spacing("16v"),
	},
});

export const getServerSideProps = (async (context) =>
	guardDeclaration(
		context,
		{ id: context.params?.declaration ?? "" },
		{
			includeLibrary: true,
			trackVisit: true,
		},
	)) satisfies GetServerSideProps<
	DeclarationPageProps | NotFoundProps,
	{ declaration: string }
>;

export default orNotFound(DeclarationPage);
