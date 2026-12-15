import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { genericOAuth } from "better-auth/plugins";
import { jwtDecode } from "jwt-decode";
import { Pool } from "pg";
import { upsertEntityToUser } from "~/lib/proconnectEntity";

const pool = new Pool({
	connectionString: process.env.POSTGRESQL_ADDON_URI,
	max: Number(process.env.PG_AUTH_POOL_MAX) || 5,
	idleTimeoutMillis: 30_000,
	connectionTimeoutMillis: 5_000,
});

const genericOAuthPlugin = genericOAuth({
	config: [
		{
			providerId: "proconnect",
			clientId: process.env.PROCONNECT_CLIENT_ID as string,
			clientSecret: process.env.PROCONNECT_CLIENT_SECRET as string,
			scopes: ["openid", "email", "given_name", "usual_name", "siret"],
			redirectURI: `${process.env.NEXT_PUBLIC_BETTER_AUTH_URL}/api/better-auth/callback/proconnect`,
			discoveryUrl: `https://${process.env.PROCONNECT_DOMAIN}/api/v2/.well-known/openid-configuration`,
			pkce: true,
			// Accounts are keyed on the ProConnect userinfo `sub`.
			accountSubject: ({ profile }) => String(profile.id ?? ""),
			getUserInfo: async (tokens) => {
				const res = await fetch(
					`https://${process.env.PROCONNECT_DOMAIN}/api/v2/userinfo`,
					{
						headers: {
							Authorization: `Bearer ${tokens.accessToken}`,
						},
						signal: AbortSignal.timeout(10_000),
					},
				);

				if (!res.ok) {
					return null;
				}

				const responseText = await res.text();

				let data: Record<string, string | number> = {};

				try {
					data = JSON.parse(responseText);
				} catch {
					data =
						(jwtDecode(responseText) as Record<string, string | number>) || {};
				}

				if (
					typeof data.sub === "string" &&
					typeof data.given_name === "string" &&
					typeof data.email === "string" &&
					typeof data.siret === "string"
				) {
					return {
						id: data.sub,
						name: data.given_name,
						email: data.email,
						emailVerified: true,
						siret: Number.parseInt(data.siret, 10),
						createdAt: data.created_at ? new Date(data.created_at) : new Date(),
						updatedAt: data.updated_at ? new Date(data.updated_at) : new Date(),
					};
				}
				return null;
			},
			mapProfileToUser(profile) {
				return {
					name: profile.name,
					email: profile.email,
					emailVerified: profile.emailVerified,
					siret: profile.siret,
					createdAt: profile.createdAt,
					updatedAt: profile.updatedAt,
				};
			},
		},
	],
});

const baseConfig = {
	database: pool,
	baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
	basePath: "/api/better-auth",
	// The SIRET comes only from ProConnect: `input: false` would also drop it from the provider profile.
	disabledPaths: ["/update-user"] as string[],
	hooks: {
		after: upsertEntityToUser,
	},
	verification: {
		modelName: "verifications",
		fields: {
			expiresAt: "expires_at",
			createdAt: "created_at",
			updatedAt: "updated_at",
		},
	},
	session: {
		modelName: "sessions",
		fields: {
			userId: "user_id",
			expiresAt: "expires_at",
			ipAddress: "ip_address",
			userAgent: "user_agent",
			createdAt: "created_at",
			updatedAt: "updated_at",
		},
	},
	account: {
		modelName: "accounts",
		fields: {
			userId: "user_id",
			accountId: "account_id",
			providerId: "provider_id",
			accessToken: "access_token",
			refreshToken: "refresh_token",
			idToken: "id_token",
			accessTokenExpiresAt: "access_token_expires_at",
			refreshTokenExpiresAt: "refresh_token_expires_at",
			createdAt: "created_at",
			updatedAt: "updated_at",
		},
	},
	user: {
		modelName: "users",
		fields: {
			emailVerified: "email_verified",
			createdAt: "created_at",
			updatedAt: "updated_at",
		},
		additionalFields: {
			siret: {
				type: "number" as const,
			},
		},
	},
	advanced: {
		database: {
			generateId: "serial" as const,
		},
		cookies: {
			state: {
				attributes: {
					sameSite: "none" as const,
					secure: true,
				},
			},
		},
	},
} as const;

// App Router instance — includes nextCookies() for automatic cookie handling in RSC/Server Actions
export const auth = betterAuth({
	...baseConfig,
	plugins: [nextCookies(), genericOAuthPlugin],
});

// Pages Router instance — no nextCookies() to avoid next/headers import errors.
// Use this in getServerSideProps / API routes where you pass headers explicitly.
export const authPages = betterAuth({
	...baseConfig,
	plugins: [genericOAuthPlugin],
});
