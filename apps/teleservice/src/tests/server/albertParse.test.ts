import { describe, expect, it } from "vitest";
import { parseAlbertResponse } from "~/server/api/routers/albert";

const reply = (content: string) => ({ choices: [{ message: { content } }] });

describe("parseAlbertResponse", () => {
	it("reads the JSON object wrapped in prose and code fences", () => {
		const parsed = parseAlbertResponse(
			reply(
				'Voici le résultat :\n```json\n{\n  "taux": "75%",\n  "service": { "name": "Démarche", "url": null },\n  "usedTools": ["NVDA"]\n}\n```',
			),
		);

		expect(parsed?.taux).toBe("75%");
		expect(parsed?.service.name).toBe("Démarche");
		expect(parsed?.usedTools).toEqual(["NVDA"]);
	});

	it("rejects an unclosed object in linear time", () => {
		const pathological = `{${'"a"'.repeat(200_000)}`;
		const started = performance.now();

		expect(parseAlbertResponse(reply(pathological))).toBeNull();
		expect(performance.now() - started).toBeLessThan(500);
	});

	it("rejects a reply without any JSON", () => {
		expect(parseAlbertResponse(reply("Je ne sais pas."))).toBeNull();
	});
});
