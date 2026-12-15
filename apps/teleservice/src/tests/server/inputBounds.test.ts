import { describe, expect, it } from "vitest";
import z from "zod";
import { auditTools } from "~/forms/audit/auditSchema";
import { schemaForm } from "~/forms/schema/schemaSchema";
import { LIST_MAX, LONG_TEXT_MAX, SHORT_TEXT_MAX } from "~/forms/rules";
import {
	createTRPCCallerFactory,
	createTRPCRouter,
	formatError,
	publicProcedure,
} from "~/server/api/trpc";
import { SECTION_PATCH } from "~/server/api/utils/section-write";

const FLOOD = 100_000;
const flood = <T>(item: T) => Array.from({ length: FLOOD }, () => item);

describe("section inputs: oversized lists cost one issue, not one per item", () => {
	it.each([
		["audit.usedTools", SECTION_PATCH.audit, { usedTools: flood(1) }],
		[
			"audit.testEnvironments",
			SECTION_PATCH.audit,
			{ testEnvironments: flood(1) },
		],
		["audit.technologies", SECTION_PATCH.audit, { technologies: flood(1) }],
		[
			"schema.actionPlanUrls",
			SECTION_PATCH.schema,
			{ actionPlanUrls: flood(1) },
		],
		[
			"audit form",
			auditTools,
			{
				rgaa_version: "rgaa_4",
				technologies: "- x",
				usedTools: `- ${"x".repeat(LONG_TEXT_MAX)}`,
				testEnvironments: "- x",
			},
		],
	] as const)("%s", (_, schema, input) => {
		const result = (schema as z.ZodType).safeParse(input);

		expect(result.success).toBe(false);
		expect(result.error?.issues.length).toBeLessThanOrEqual(2);
	});

	it("stops the strict schema form before its per-item rules", () => {
		const flooded = schemaForm.safeParse({
			name: "Schéma",
			url: "",
			actionPlanUrls: flood({ name: "", url: "" }),
		});
		const notAList = schemaForm.safeParse({
			name: "Schéma",
			url: "",
			actionPlanUrls: "x",
		});

		expect(flooded.error?.issues).toHaveLength(1);
		expect(notAList.error?.issues).toHaveLength(1);
	});

	it("bounds the date fields", () => {
		expect(
			SECTION_PATCH.audit.safeParse({ date: "2026-01-01".repeat(1000) })
				.success,
		).toBe(false);
		expect(SECTION_PATCH.audit.safeParse({ date: "2026-01-01" }).success).toBe(
			true,
		);
	});

	it("accepts a full but legitimate list", () => {
		const tools = Array.from({ length: LIST_MAX }, (_, i) => `Outil ${i}`);

		expect(SECTION_PATCH.audit.safeParse({ usedTools: tools }).success).toBe(
			true,
		);
		expect(
			SECTION_PATCH.audit.safeParse({ usedTools: [...tools, "un de trop"] })
				.success,
		).toBe(false);
	});

	it("still validates each item of a short list", () => {
		const result = SECTION_PATCH.audit.safeParse({ usedTools: ["NVDA", 1] });

		expect(result.error?.issues[0]?.path).toEqual(["usedTools", 1]);
	});
});

describe("section inputs: text bounds", () => {
	it.each([
		["audit.realisedBy", SECTION_PATCH.audit, "realisedBy", SHORT_TEXT_MAX],
		[
			"audit.nonCompliantElements",
			SECTION_PATCH.audit,
			"nonCompliantElements",
			LONG_TEXT_MAX,
		],
		["contact.name", SECTION_PATCH.contact, "name", SHORT_TEXT_MAX],
		["schema.name", SECTION_PATCH.schema, "name", SHORT_TEXT_MAX],
		["infos.name", SECTION_PATCH.infos, "name", SHORT_TEXT_MAX],
	] as const)("%s", (_, schema, field, max) => {
		const parse = (length: number) =>
			(schema as z.ZodType).safeParse({ [field]: "é".repeat(length) });

		expect(parse(max).error?.issues.some((i) => i.path[0] === field)).not.toBe(
			true,
		);
		const tooLong = parse(max + 1);
		expect(tooLong.success).toBe(false);
		expect(
			tooLong.error?.issues.find((i) => i.path[0] === field)?.message,
		).toMatch(/caractères maximum/);
	});

	it("keeps the largest non-conformities save under the 100 kB body limit", () => {
		const line =
			"- Critère 1.1 : l’image « logo » n’a pas d’alternative textuelle pertinente.\n";
		const fill = line
			.repeat(Math.ceil(LONG_TEXT_MAX / line.length))
			.slice(0, LONG_TEXT_MAX);
		const values = {
			hasBlockingElements: true,
			blockingElements: fill,
			nonCompliantElements: fill,
			optionalElements: fill,
			disproportionnedCharge: fill,
		};
		expect(SECTION_PATCH.audit.safeParse(values).success).toBe(true);

		const body = JSON.stringify({ 0: { json: { declarationId: 1, values } } });
		expect(new TextEncoder().encode(body).byteLength).toBeLessThan(100 * 1024);
	});
});

describe("formatError", () => {
	const router = createTRPCRouter({
		save: publicProcedure
			.input(z.object({ values: SECTION_PATCH.audit }))
			.mutation(() => null),
	});

	it("reports a bounded issue list and a generic message for a rejected input", async () => {
		const caller = createTRPCCallerFactory(router)({} as never);
		const error: { cause?: unknown; message: string } = await caller
			.save({ values: { usedTools: Array(LIST_MAX).fill(1) } as never })
			.then(
				() => ({ message: "" }),
				(e: unknown) => e as { cause?: unknown; message: string },
			);

		const shape = formatError({
			shape: { message: error.message, data: {} },
			error,
		});

		expect(error.message.length).toBeGreaterThan(1_000);
		expect(shape.message).toBe("Données invalides");
		expect(shape.data.zodError).toHaveLength(20);
		expect(JSON.stringify(shape).length).toBeLessThan(5_000);
	});

	it("leaves other errors untouched", () => {
		const shape = formatError({
			shape: { message: "Declaration not found.", data: {} },
			error: { cause: undefined },
		});

		expect(shape).toEqual({
			message: "Declaration not found.",
			data: { zodError: null },
		});
	});
});
