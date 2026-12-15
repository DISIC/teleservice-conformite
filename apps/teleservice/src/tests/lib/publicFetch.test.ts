import type { LookupAddress } from "node:dns";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
	assertPublicUrl,
	createPublicOnlyLookup,
	fetchPublicText,
	isBlockedAddress,
} from "~/lib/publicFetch";

const fetchMock = vi.hoisted(() => vi.fn());
vi.mock("undici", async (importOriginal) => ({
	...(await importOriginal<typeof import("undici")>()),
	fetch: fetchMock,
}));

const PUBLIC_IP_URL = "https://93.184.215.14/accessibilite";

afterEach(() => {
	fetchMock.mockReset();
});

describe("isBlockedAddress", () => {
	it.each([
		"127.0.0.1",
		"10.1.2.3",
		"172.20.0.1",
		"192.168.1.1",
		"169.254.169.254",
		"100.100.100.200",
		"0.0.0.0",
		"::1",
		"::",
		"::ffff:127.0.0.1",
		"::ffff:a9fe:a9fe",
		"fd00:ec2::254",
		"fe80::1",
		"not-an-ip",
	])("blocks %s", (address) => {
		expect(isBlockedAddress(address)).toBe(true);
	});

	it.each(["93.184.215.14", "2a00:1450:4007:80e::200e"])(
		"allows %s",
		(address) => {
			expect(isBlockedAddress(address)).toBe(false);
		},
	);
});

describe("assertPublicUrl", () => {
	it.each([
		"ftp://example.fr/",
		"file:///etc/passwd",
		"http://127.0.0.1:3000/",
		"http://0x7f.1/",
		"http://2130706433/",
		"http://[::1]/",
		"http://[::ffff:169.254.169.254]/",
		"http://169.254.169.254/latest/meta-data/",
		"http://localhost/",
	])("refuses %s", async (url) => {
		await expect(assertPublicUrl(new URL(url))).rejects.toMatchObject({
			code: "BAD_REQUEST",
		});
	});

	it("accepts a public IP literal", async () => {
		await expect(
			assertPublicUrl(new URL(PUBLIC_IP_URL)),
		).resolves.toBeUndefined();
	});
});

describe("fetchPublicText", () => {
	it("revalidates redirect targets", async () => {
		fetchMock.mockImplementation(
			async () =>
				new Response(null, {
					status: 302,
					headers: { location: "http://169.254.169.254/latest/meta-data/" },
				}),
		);

		await expect(fetchPublicText(PUBLIC_IP_URL)).rejects.toMatchObject({
			code: "BAD_REQUEST",
		});
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});

	it("follows a redirect to another public address", async () => {
		fetchMock
			.mockResolvedValueOnce(
				new Response(null, {
					status: 301,
					headers: { location: "/declaration" },
				}),
			)
			.mockResolvedValueOnce(new Response("<main>ok</main>"));

		await expect(fetchPublicText(PUBLIC_IP_URL)).resolves.toBe(
			"<main>ok</main>",
		);
		expect(String(fetchMock.mock.calls[1]?.[0])).toBe(
			"https://93.184.215.14/declaration",
		);
	});

	it("stops after too many redirects", async () => {
		fetchMock.mockImplementation(
			async () =>
				new Response(null, { status: 302, headers: { location: "/loop" } }),
		);

		await expect(
			fetchPublicText(PUBLIC_IP_URL, { maxRedirects: 2 }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});

	it("caps the response size", async () => {
		fetchMock.mockImplementation(async () => new Response("x".repeat(2048)));

		await expect(
			fetchPublicText(PUBLIC_IP_URL, { maxBytes: 1024 }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
	});

	it("hides the target's status behind a generic message", async () => {
		fetchMock.mockResolvedValue(
			new Response(null, { status: 503, statusText: "Internal Admin Panel" }),
		);

		const error = await fetchPublicText(PUBLIC_IP_URL).catch((e: Error) => e);

		expect(error).toMatchObject({
			code: "BAD_REQUEST",
			message: "Impossible de récupérer la page",
		});
	});

	it("hides network failures behind the same message", async () => {
		fetchMock.mockRejectedValue(
			new TypeError("fetch failed", { cause: { code: "ECONNREFUSED" } }),
		);

		await expect(fetchPublicText(PUBLIC_IP_URL)).rejects.toMatchObject({
			message: "Impossible de récupérer la page",
		});
	});

	it("dials through the connect-time address check", async () => {
		fetchMock.mockResolvedValue(new Response("ok"));

		await fetchPublicText(PUBLIC_IP_URL);

		expect(fetchMock.mock.calls[0]?.[1]?.dispatcher).toBeDefined();
	});
});

describe("createPublicOnlyLookup", () => {
	const lookupWith = (addresses: LookupAddress[]) =>
		createPublicOnlyLookup(async () => addresses);

	const call = (addresses: LookupAddress[], options: { all?: boolean } = {}) =>
		new Promise<{
			error: NodeJS.ErrnoException | null;
			address: unknown;
			family?: number;
		}>((resolve) =>
			lookupWith(addresses)("example.fr", options, (error, address, family) =>
				resolve({ error, address, family }),
			),
		);

	it("answers a single public address in the one-address shape", async () => {
		const result = await call([{ address: "93.184.215.14", family: 4 }]);

		expect(result).toEqual({
			error: null,
			address: "93.184.215.14",
			family: 4,
		});
	});

	it("answers every address when the socket asks for all of them", async () => {
		const addresses = [
			{ address: "93.184.215.14", family: 4 },
			{ address: "2a00:1450:4007:80e::200e", family: 6 },
		];

		const result = await call(addresses, { all: true });

		expect(result.error).toBeNull();
		expect(result.address).toEqual(addresses);
	});

	it.each([
		[[{ address: "127.0.0.1", family: 4 }]],
		[[{ address: "169.254.169.254", family: 4 }]],
		[[{ address: "::ffff:10.0.0.1", family: 6 }]],
		[[{ address: "fd00::1", family: 6 }]],
		[
			[
				{ address: "93.184.215.14", family: 4 },
				{ address: "10.0.0.1", family: 4 },
			],
		],
		[[]],
	])("refuses %j in both shapes", async (addresses) => {
		for (const options of [{}, { all: true }]) {
			const result = await call(addresses, options);
			expect(result.error?.code).toBe("EADDRBLOCKED");
		}
	});

	it("passes a resolution failure through", async () => {
		const failure = Object.assign(new Error("not found"), {
			code: "ENOTFOUND",
		});
		const result = await new Promise<NodeJS.ErrnoException | null>((resolve) =>
			createPublicOnlyLookup(() => Promise.reject(failure))(
				"nowhere.invalid",
				{},
				(error) => resolve(error),
			),
		);

		expect(result).toBe(failure);
	});
});
