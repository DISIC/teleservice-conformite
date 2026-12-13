import type { ParsedUrlQuery } from "node:querystring";
import { fr } from "@codegouvfr/react-dsfr";
import { Alert } from "@codegouvfr/react-dsfr/Alert";
import { Button } from "@codegouvfr/react-dsfr/Button";
import type { GetServerSideProps, InferGetServerSidePropsType, Redirect } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import { api } from "~/lib/api";
import { authPages } from "~/lib/auth";
import { readPageSession } from "~/lib/server-guards";
import { pageTitle } from "~/lib/serviceName";

interface Params extends ParsedUrlQuery {
	token?: string;
	email?: string;
}

const INVITE_TOKEN_RE = /^[0-9a-f]{64}$/;

interface AcceptInviteProps {
	token: string;
	email: string;
}

export default function AcceptInvite({
	token,
	email,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
	const router = useRouter();
	const validateInvite = api.accessRight.validateInvite.useMutation({
		onSuccess: () => {
			void router.push("/dashboard/declarations");
		},
	});

	return (
		<>
			<Head>
				<title>{pageTitle("Accepter l’invitation")}</title>
			</Head>
			<div className={fr.cx("fr-container", "fr-my-7w")}>
				<h1>Accepter l’invitation à collaborer</h1>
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
		</>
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

	if (!session || sessionEmail !== email.toLowerCase()) {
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

		return { redirect: { destination: callback.response.url, permanent: false } };
	}

	return {
		props: {
			token,
			email: session.user.email,
		},
	};
}) satisfies GetServerSideProps<AcceptInviteProps>;
