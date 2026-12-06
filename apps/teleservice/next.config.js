import { withPayload } from "@payloadcms/next/withPayload";

const securityHeaders = [
	{ key: "X-Content-Type-Options", value: "nosniff" },
	{ key: "X-Frame-Options", value: "DENY" },
	{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
	{
		key: "Permissions-Policy",
		value: "camera=(), microphone=(), geolocation=()",
	},
	...(process.env.NODE_ENV === "production"
		? [
				{
					key: "Strict-Transport-Security",
					value: "max-age=31536000; includeSubDomains",
				},
			]
		: []),
];

/** @type {import("next").NextConfig} */
const config = {
	agentRules: false,
	reactStrictMode: true,
	// An e2e dev server may run beside the developer's: each needs its own dist directory and lock.
	distDir: process.env.NEXT_DIST_DIR,
	turbopack: {},
	transpilePackages: ["@codegouvfr/react-dsfr", "tss-react"],
	devIndicators: {
		position: "bottom-right",
	},
	async headers() {
		return [
			{
				source: "/:path*",
				headers: securityHeaders,
			},
			{
				source: "/accept-invite",
				headers: [{ key: "Referrer-Policy", value: "no-referrer" }],
			},
		];
	},
};

export default withPayload(config, { devBundleServerPackages: false });
