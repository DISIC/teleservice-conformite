import { fr } from "@codegouvfr/react-dsfr";
import Button from "@codegouvfr/react-dsfr/Button";
import NationalIdentityCard from "@codegouvfr/react-dsfr/picto/NationalIdentityCard";
import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import Head from "next/head";
import { useCallback, useRef, useState } from "react";
import { tss } from "tss-react";
import { EditActionProvider, Part } from "~/components/form/Part";
import { ReadOnlyField } from "~/components/form/fields/ReadOnlyField";
import { PageHeading } from "~/components/layout/PageHeading";
import { ItemActions } from "~/components/library/ItemActions";
import { LibraryList } from "~/components/library/LibraryList";
import { LinkedDeclarationsTag } from "~/components/library/LinkedDeclarationsTag";
import { useConfirmLibraryEdit } from "~/components/library/useConfirmLibraryEdit";
import {
	ConfirmationModal,
	type ConfirmationModalActions,
} from "~/components/modal/ConfirmationModal";
import {
	LibraryContactModal,
	type LibraryContactModalActions,
} from "~/components/modal/LibraryContactModal";
import EmptyState from "~/components/ui/EmptyState";
import { CONTACT_FAQ } from "~/components/ui/emptyStateFaq";
import { Loader } from "~/components/ui/Loader";
import { type AlertDetails, PageAlert } from "~/components/ui/PageAlert";
import { useFocusAfterDelete } from "~/hooks/useFocusAfterDelete";
import type { Contact, Entity } from "~/payload/payload-types";
import { api } from "~/lib/api";
import { loadEntityForPage } from "~/lib/server-guards";
import { pageTitle } from "~/lib/serviceName";

export default function ContactsPage({
	entity,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
	const { classes } = useStyles();
	const utils = api.useUtils();

	const contactModalActions = useRef<LibraryContactModalActions>(null);
	const confirmationModalActions = useRef<ConfirmationModalActions>(null);
	const [alert, setAlert] = useState<AlertDetails | null>(null);

	const {
		data: contacts = [],
		isLoading,
		isFetching,
	} = api.library.contact.list.useQuery();
	const { addButtonId, deleteButtonId, deleteItem } = useFocusAfterDelete({
		itemName: "contact",
		isFetching,
		deleteMutation: api.library.contact.delete.useMutation({
			onSuccess: () => {
				setAlert({
					description: "Votre contact a été supprimé avec succès",
					severity: "success",
				});
				return utils.library.contact.list.invalidate();
			},
			onError: (e) => setAlert({ description: e.message, severity: "error" }),
		}),
	});

	const confirmDelete = useCallback(
		(contact: Contact) =>
			confirmationModalActions.current?.open({
				title: "Supprimer le contact",
				confirmLabel: "Supprimer le contact",
				confirmIconId: "fr-icon-delete-line",
				confirmBackgroundColor:
					fr.colors.decisions.background.actionHigh.error.default,
				description: (
					<>
						<p>
							Êtes-vous sûr de vouloir supprimer le contact{" "}
							<strong>{contact.name}</strong> ? Cette action est irréversible.
						</p>
						<p>
							Les déclarations liées à ce contact conservent les informations
							déjà renseignées, mais ne seront plus mises à jour depuis votre
							bibliothèque.
						</p>
					</>
				),
				onConfirm: () => deleteItem(contact.id),
			}),
		[confirmationModalActions, deleteItem],
	);

	const confirmEdit = useConfirmLibraryEdit({
		kind: "contact",
		confirmationModalActions,
		onError: (description) => setAlert({ description, severity: "error" }),
	});
	const openEdit = (contact: Contact) =>
		confirmEdit(contact.id, () => contactModalActions.current?.open(contact));

	const openCreate = () => contactModalActions.current?.open();

	return (
		<>
			<Head>
				<title>{pageTitle("Mes points de contacts accessibilité")}</title>
			</Head>
			<PageHeading
				title="Mes points de contacts accessibilité"
				pictogram={<NationalIdentityCard fontSize="3.5rem" />}
				entityName={entity.name}
				actions={
					<Button
						iconId="fr-icon-add-line"
						onClick={openCreate}
						nativeButtonProps={{ id: addButtonId }}
					>
						Ajouter un point de contact
					</Button>
				}
			/>
			<div className={fr.cx("fr-container")}>
				<div className={classes.main}>
					<PageAlert alert={alert} onClose={() => setAlert(null)} />
					{isLoading || isFetching ? (
						<Loader />
					) : contacts.length === 0 ? (
						<EmptyState
							pictogram={<NationalIdentityCard fontSize="4rem" />}
							title="Vous n’avez aucun point de contact enregistré"
							description="Centralisez et gérez ici les points de contacts nécessaires à vos déclarations d’accessibilité."
							ctaProps={{
								children: "Ajouter un point de contact",
								onClick: openCreate,
								iconId: "fr-icon-add-line",
							}}
							faq={CONTACT_FAQ}
						/>
					) : (
						<LibraryList
							id="contacts-list-title"
							title="Liste de mes points de contact"
						>
							{contacts.map((contact) => (
								<li key={contact.id}>
									<EditActionProvider
										value={
											<ItemActions
												label={contact.name}
												onEdit={() => openEdit(contact)}
												onDelete={() => confirmDelete(contact)}
												deleteButtonId={deleteButtonId(contact.id)}
											/>
										}
									>
										<Part
											readOnly
											definitionList
											grid={false}
											title={contact.name}
											titleAside={
												<LinkedDeclarationsTag
													count={contact.declarations?.totalDocs}
												/>
											}
										>
											<ReadOnlyField
												label="Email"
												value={contact.email ?? ""}
											/>
											<ReadOnlyField
												label="URL du formulaire de contact"
												value={contact.url ?? ""}
												link
											/>
										</Part>
									</EditActionProvider>
								</li>
							))}
						</LibraryList>
					)}
				</div>
			</div>
			<ConfirmationModal ref={confirmationModalActions} />
			<LibraryContactModal
				ref={contactModalActions}
				onCreated={(name) =>
					setAlert({
						description: `Le contact « ${name} » a été ajouté avec succès`,
						severity: "success",
					})
				}
			/>
		</>
	);
}

const useStyles = tss.withName({ ContactsPage }).create({
	main: {
		paddingBlock: fr.spacing("12v"),
	},
	contactList: {
		listStyle: "none",
		padding: 0,
		margin: 0,
		display: "flex",
		flexDirection: "column",
		gap: fr.spacing("6v"),
		"& > li": {
			margin: 0,
			padding: 0,
		},
		"& > li > div, & dl": {
			gap: fr.spacing("8v"),
		},
	},
	bold: {
		fontWeight: 700,
	},
});

export const getServerSideProps = (async (context) => {
	const { session, entity } = await loadEntityForPage(context);

	if (!session) return { redirect: { destination: "/", permanent: false } };
	if (!entity)
		return {
			redirect: { destination: "/dashboard/declarations", permanent: false },
		};

	return { props: { entity } };
}) satisfies GetServerSideProps<{ entity: Entity }>;
