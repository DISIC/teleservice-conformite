import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { fetchPublicText } from "~/lib/publicFetch";

const lookupMock = vi.hoisted(() => vi.fn());
vi.mock("node:dns/promises", async (importOriginal) => ({
	...(await importOriginal<typeof import("node:dns/promises")>()),
	lookup: lookupMock,
}));

let server: Server;
let hits = 0;

beforeAll(async () => {
	server = createServer((_, response) => {
		hits++;
		response.end("internal secret");
	});
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
});

afterAll(() => {
	server.close();
});

describe("fetchPublicText against DNS rebinding", () => {
	it("refuses a host that answers public to the check, then loopback to the socket", async () => {
		const { port } = server.address() as AddressInfo;
		lookupMock
			.mockResolvedValueOnce([{ address: "93.184.215.14", family: 4 }])
			.mockResolvedValue([{ address: "127.0.0.1", family: 4 }]);

		await expect(
			fetchPublicText(`http://rebind.example:${port}/`),
		).rejects.toMatchObject({
			code: "BAD_REQUEST",
			message: "Impossible de récupérer la page",
		});
		expect(lookupMock.mock.calls.length).toBeGreaterThanOrEqual(2);
		expect(hits).toBe(0);
	});
});
