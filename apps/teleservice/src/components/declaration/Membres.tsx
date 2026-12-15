import { fr } from "@codegouvfr/react-dsfr";
import { Badge } from "@codegouvfr/react-dsfr/Badge";
import { Button } from "@codegouvfr/react-dsfr/Button";
import { Table } from "@codegouvfr/react-dsfr/Table";
import { EmptyValue } from "~/components/ui/EmptyValue";
import { hiddenCaption } from "~/components/ui/Table";
import { useRef } from "react";
import { tss } from "tss-react";
import {
	InviteMembersModal,
	type InviteMembersModalActions,
} from "~/components/modal/InviteMembersModal";
import {
	ConfirmationModal,
	type ConfirmationModalActions,
} from "~/components/modal/ConfirmationModal";
import { Loader } from "~/components/ui/Loader";
import type { AccessRight } from "~/payload/payload-types";
import type { AccessRightAugmented } from "~/server/api/routers/accessRight";
import type { PopulatedDeclaration } from "~/server/api/utils/payload-helper";
import { api } from "~/lib/api";
import { authClient, type Session } from "~/lib/auth-client";

interface MembresProps {
	declaration: PopulatedDeclaration;
}

export default function Membres({ declaration }: MembresProps) {
	const { classes } = useStyles();
	const { data: session } = authClient.useSession();

	const { mutateAsync: resendInviteMail } =
		api.accessRight.resendInviteMail.useMutation();
	const { data: tmpAccessRights, isLoading: isLoadingAccessRight } =
		api.accessRight.getByDeclarationId.useQuery({
			declarationId: declaration.id,
		});

	const accessRights = tmpAccessRights ?? [];

	const apiUtils = api.useUtils();
	const { mutate: removeAccessRight } = api.accessRight.delete.useMutation({
		onSuccess: () =>
			apiUtils.accessRight.getByDeclarationId.invalidate({
				declarationId: declaration.id,
			}),
	});

	const inviteMembersModalActions = useRef<InviteMembersModalActions>(null);
	const confirmationModalActions = useRef<ConfirmationModalActions>(null);

	const StatusBadge = ({
		role,
		status,
	}: {
		role: AccessRight["role"];
		status: AccessRight["status"];
	}) => {
		if (status === "pending") {
			return <Badge as="span">Invitation envoyée</Badge>;
		}

		return role === "admin" ? (
			<Badge as="span" className={classes.adminBadge}>
				Administrateur
			</Badge>
		) : (
			<Badge as="span">Membre</Badge>
		);
	};

	const ActionsButtons = ({
		accessRight,
		session,
	}: {
		accessRight: AccessRightAugmented;
		session: Session | null;
	}) => {
		const isSelf = Number(session?.user.id) === accessRight?.user?.id;
		const isCreator = declaration.created_by?.id === Number(session?.user.id);
		const isInvitePending = accessRight.status === "pending";

		if (isSelf || (!isCreator && !isInvitePending)) {
			return (
				<span className={fr.cx("fr-text--sm", "fr-mb-0")}>
					Aucune action disponible
				</span>
			);
		}

		const displayName = accessRight?.user?.name
			? `${accessRight.user.name} (${accessRight.user.email})`
			: (accessRight.tmpUserEmail ?? "");

		return (
			<div className={classes.buttonsContainer}>
				{isCreator && (
					<Button
						size="small"
						priority="secondary"
						className={classes.button}
						onClick={() =>
							confirmationModalActions.current?.open({
								title: "Confirmer la suppression",
								description: (
									<p>
										Êtes-vous sûr de vouloir retirer l'accès à{" "}
										<strong>{displayName}</strong> ?
									</p>
								),
								onConfirm: () => removeAccessRight(accessRight.id),
							})
						}
					>
						Retirer l'accès
					</Button>
				)}
				{isInvitePending && (
					<Button
						size="small"
						priority="secondary"
						className={classes.button}
						onClick={() => resendInviteMail(accessRight.id)}
					>
						Renvoyer l'invitation
					</Button>
				)}
			</div>
		);
	};

	if (isLoadingAccessRight) return <Loader />;

	return (
		<section id="members-tab">
			<div className={classes.wrapperMembers}>
				<Button
					priority="secondary"
					iconId="fr-icon-user-add-line"
					onClick={() => inviteMembersModalActions.current?.open()}
				>
					Inviter un membre
				</Button>
				<InviteMembersModal
					declarationId={declaration.id}
					ref={inviteMembersModalActions}
				/>
				<ConfirmationModal ref={confirmationModalActions} />
			</div>
			<Table
				caption="Liste des membres ayant accès à la déclaration"
				noCaption
				bordered
				className={classes.table}
				data={accessRights.map((accessRight) => [
					<div key={`user-${accessRight.id}`}>
						{accessRight?.user?.name || <EmptyValue />}
					</div>,
					<div key={`mail-${accessRight.id}`}>
						{accessRight?.user?.email || accessRight.tmpUserEmail || (
							<EmptyValue />
						)}
					</div>,
					<div key={`status-${accessRight.id}`}>
						<StatusBadge role={accessRight.role} status={accessRight.status} />
					</div>,
					<ActionsButtons
						key={`actions-${accessRight.id}`}
						accessRight={accessRight}
						session={session}
					/>,
				])}
				headers={[
					<div key="user" className={classes.tableHeader}>
						Utilisateur
					</div>,
					<div key="mail" className={classes.tableHeader}>
						Mail
					</div>,
					<div key="status" className={classes.tableHeader}>
						Statut
					</div>,
					<div key="actions" className={classes.tableHeader}>
						Actions
					</div>,
				]}
			/>
		</section>
	);
}

const useStyles = tss.withName({ Membres }).create({
	adminBadge: {
		backgroundColor:
			fr.colors.decisions.background.contrast.purpleGlycine.default,
		color: fr.colors.decisions.text.label.purpleGlycine.default,
	},
	readerBadge: {
		backgroundColor: fr.colors.decisions.background.contrast.info.default,
		color: fr.colors.decisions.text.default.info.default,
	},
	buttonsContainer: {
		width: "min-content",
		display: "flex",
		flexDirection: "row",
		gap: fr.spacing("2v"),
	},
	button: {
		width: "max-content",
	},
	wrapperMembers: {
		display: "flex",
		flexDirection: "column",
		alignItems: "flex-end",
	},
	table: {
		table: {
			display: "table",
		},
		...hiddenCaption,
		"thead::after, tbody::after": {
			backgroundImage: "none!important",
		},
		"tbody::after": {
			borderBottom: `1px solid ${fr.colors.decisions.border.contrast.grey.default}`,
		},
		"table tbody tr": {
			backgroundImage: `linear-gradient(0deg, ${fr.colors.decisions.border.contrast.grey.default},  ${fr.colors.decisions.border.contrast.grey.default})!important`,
		},
	},
	tableHeader: {
		minWidth: "max-content",
	},
});
