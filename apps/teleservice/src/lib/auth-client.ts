import { nextCookies } from "better-auth/next-js";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
	baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
	basePath: "/api/better-auth",
	plugins: [nextCookies()],
});

export type Session = typeof authClient.$Infer.Session;
