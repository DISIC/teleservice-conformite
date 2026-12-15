import type { ParsedUrlQuery } from "node:querystring";
import { fr } from "@codegouvfr/react-dsfr";
import { Alert } from "@codegouvfr/react-dsfr/Alert";
import { Button } from "@codegouvfr/react-dsfr/Button";
import type {
	GetServerSideProps,
	InferGetServerSidePropsType,
	Redirect,
} from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { api } from "~/lib/api";
import { authPages } from "~/lib/auth";
import { authClient } from "~/lib/auth-client";
import { readPageSession } from "~/lib/server-guards";
import { pageTitle } from "~/lib/serviceName";

interface Params extends ParsedUrlQuery {
	token?: string;
	email?: string;
}

const INVITE_TOKEN_RE = /^[0-9a-f]{64}$/;

type AcceptInviteProps =
	| { kind: "invite"; token: string; email: string }
	| { kind: "wrongAccount"; sessionEmail: string; invitedEmail: string };

export default function AcceptInvite(
	props: InferGetServerSidePropsType<typeof getServerSideProps>,
) {
	const router = useRouter();
	const validateInvite = api.accessRight.validateInvite.useMutation({
		onSuccess: () => {
			void router.push("/dashboard/declarations");
		},
	});

	const heading = (
		<>
			<Head>
				<title>{pageTitle("Accepter l’invitation")}</title>
			</Head>
			<h1>Accepter l’invitation à collaborer</h1>
		</>
	);

	// Sending a signed-in user back to ProConnect loops: its SSO session returns the same account.
	if (props.kind === "wrongAccount") {
		return (
			<div className={fr.cx("fr-container", "fr-my-7w")}>
				{heading}
				<Alert
					severity="warning"
					title="Cette invitation est destinée à un autre compte"
					description={
						<>
							Vous êtes connecté avec l’adresse{" "}
							<strong>{props.sessionEmail}</strong>, mais l’invitation a été
							envoyée à <strong>{props.invitedEmail}</strong>. Déconnectez-vous,
							puis reconnectez-vous avec cette adresse pour l’accepter.
						</>
					}
					className={fr.cx("fr-mb-4w")}
				/>
				<Button
					type="button"
					iconId="fr-icon-logout-box-r-line"
					onClick={async () => {
						await authClient.signOut({
							fetchOptions: { onSuccess: () => router.reload() },
						});
					}}
				>
					Se déconnecter
				</Button>
			</div>
		);
	}

	const { token, email } = props;

	return (
		<div className={fr.cx("fr-container", "fr-my-7w")}>
			{heading}
			<p>
				Vous êtes connecté avec l’adresse <strong>{email}</strong>. Confirmez
				ci-dessous pour accéder à la déclaration partagée.
			</p>
			{validateInvite.isError && (
				<Alert
					severity="error"
					title="Invitation invalide ou expirée"
					description="Ce lien d’invitation n’est plus valide ou ne correspond pas à votre compte."
					className={fr.cx("fr-mb-4w")}
				/>
			)}
			<Button
				type="button"
				disabled={validateInvite.isPending || validateInvite.isSuccess}
				onClick={() => validateInvite.mutate({ token })}
			>
				{validateInvite.isPending
					? "Validation en cours…"
					: "Accepter l’invitation"}
			</Button>
		</div>
	);
}

export const getServerSideProps = (async (context) => {
	const { token, email } = context.query as Params;

	const redirect: Redirect = {
		destination: "/",
		permanent: false,
	};

	if (
		typeof token !== "string" ||
		!INVITE_TOKEN_RE.test(token) ||
		typeof email !== "string" ||
		email.length === 0 ||
		email.length > 320 ||
		!email.includes("@")
	)
		return { redirect };

	const session = await readPageSession(context);
	const sessionEmail = session?.user?.email?.toLowerCase();

	if (session && sessionEmail !== email.toLowerCase()) {
		return {
			props: {
				kind: "wrongAccount" as const,
				sessionEmail: session.user.email,
				invitedEmail: email,
			},
		};
	}

	if (!session) {
		const callbackURL = `/accept-invite?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;
		const callback = await authPages.api.signInSocial({
			body: {
				provider: "proconnect",
				callbackURL,
				errorCallbackURL: "/",
				loginHint: email,
			},
			headers: context.req.headers as HeadersInit,
			returnHeaders: true,
		});

		context.res.setHeader("Set-Cookie", callback.headers.getSetCookie());

		if (!callback.response.url) return { redirect };

		return {
			redirect: { destination: callback.response.url, permanent: false },
		};
	}

	return {
		props: {
			kind: "invite" as const,
			token,
			email: session.user.email,
		},
	};
}) satisfies GetServerSideProps<AcceptInviteProps>;
