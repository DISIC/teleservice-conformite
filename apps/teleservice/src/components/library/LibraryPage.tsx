import { fr } from "@codegouvfr/react-dsfr";
import Button from "@codegouvfr/react-dsfr/Button";
import Head from "next/head";
import { useRef, useState } from "react";
import { tss } from "tss-react";
import { EditActionProvider, Part } from "~/components/form/Part";
import { PageHeading } from "~/components/layout/PageHeading";
import { ItemActions } from "~/components/library/ItemActions";
import { LIBRARY_KINDS, type LibraryItem } from "~/components/library/kinds";
import { LibraryList } from "~/components/library/LibraryList";
import { LinkedDeclarationsTag } from "~/components/library/LinkedDeclarationsTag";
import { useConfirmLibraryEdit } from "~/components/library/useConfirmLibraryEdit";
import {
	ConfirmationModal,
	type ConfirmationModalActions,
} from "~/components/modal/ConfirmationModal";
import {
	LibraryModal,
	type LibraryModalActions,
} from "~/components/modal/LibraryModal";
import EmptyState from "~/components/ui/EmptyState";
import { Loader } from "~/components/ui/Loader";
import { type AlertDetails, PageAlert } from "~/components/ui/PageAlert";
import { useFocusAfterDelete } from "~/hooks/useFocusAfterDelete";
import { pageTitle } from "~/lib/serviceName";
import type { LibrarySectionKind } from "~/server/api/routers/library";

interface LibraryPageProps<K extends LibrarySectionKind> {
	kind: K;
	entityName: string;
}

export function LibraryPage<K extends LibrarySectionKind>({
	kind,
	entityName,
}: LibraryPageProps<K>) {
	const { classes } = useStyles();
	const libraryKind = LIBRARY_KINDS[kind];
	const { page } = libraryKind;

	const libraryModalActions = useRef<LibraryModalActions<K>>(null);
	const confirmationModalActions = useRef<ConfirmationModalActions>(null);
	const [alert, setAlert] = useState<AlertDetails | null>(null);
	const showError = (description: string) =>
		setAlert({ description, severity: "error" });

	const { data: items = [], isLoading, isFetching } = libraryKind.useList();
	const { addButtonId, deleteButtonId, deleteItem } = useFocusAfterDelete({
		itemName: kind,
		isFetching,
		deleteMutation: libraryKind.useDelete({
			onSuccess: () =>
				setAlert({ description: page.deleted, severity: "success" }),
			onError: showError,
		}),
	});

	const confirmDelete = (item: LibraryItem<K>) =>
		confirmationModalActions.current?.open({
			title: page.confirmDelete.title,
			confirmLabel: page.confirmDelete.confirmLabel,
			confirmIconId: "fr-icon-delete-line",
			confirmBackgroundColor:
				fr.colors.decisions.background.actionHigh.error.default,
			description: page.confirmDelete.description(item.name),
			onConfirm: () => deleteItem(item.id),
		});

	const confirmEdit = useConfirmLibraryEdit({
		kind,
		confirmationModalActions,
		onError: showError,
	});
	const openEdit = (item: LibraryItem<K>) =>
		confirmEdit(item.id, () => libraryModalActions.current?.open(item));

	const openCreate = () => libraryModalActions.current?.open();

	return (
		<>
			<Head>
				<title>{pageTitle(page.title)}</title>
			</Head>
			<PageHeading
				title={page.title}
				pictogram={<page.Pictogram fontSize="3.5rem" />}
				entityName={entityName}
				actions={
					<Button
						iconId="fr-icon-add-line"
						onClick={openCreate}
						nativeButtonProps={{ id: addButtonId }}
					>
						{page.addLabel}
					</Button>
				}
			/>
			<div className={fr.cx("fr-container")}>
				<div className={classes.main}>
					<PageAlert alert={alert} onClose={() => setAlert(null)} />
					{isLoading || isFetching ? (
						<Loader />
					) : items.length === 0 ? (
						<EmptyState
							pictogram={<page.Pictogram fontSize="4rem" />}
							title={page.emptyTitle}
							description={page.emptyDescription}
							ctaProps={{
								children: page.addLabel,
								onClick: openCreate,
								iconId: "fr-icon-add-line",
							}}
							faq={page.faq}
						/>
					) : (
						<LibraryList id={`${kind}s-list-title`} title={page.listTitle}>
							{items.map((item) => (
								<li key={item.id}>
									<EditActionProvider
										value={
											<ItemActions
												label={item.name}
												onEdit={() => openEdit(item)}
												onDelete={() => confirmDelete(item)}
												deleteButtonId={deleteButtonId(item.id)}
											/>
										}
									>
										<Part
											readOnly
											definitionList={page.definitionList}
											grid={false}
											title={item.name}
											titleAside={
												<LinkedDeclarationsTag
													count={item.declarations?.totalDocs}
												/>
											}
										>
											<page.ItemBody item={item} />
										</Part>
									</EditActionProvider>
								</li>
							))}
						</LibraryList>
					)}
				</div>
			</div>
			<ConfirmationModal ref={confirmationModalActions} />
			<LibraryModal
				kind={kind}
				ref={libraryModalActions}
				onCreated={(name) =>
					setAlert({ description: page.created(name), severity: "success" })
				}
			/>
		</>
	);
}

const useStyles = tss.withName({ LibraryPage }).create({
	main: {
		paddingBlock: fr.spacing("12v"),
	},
});
