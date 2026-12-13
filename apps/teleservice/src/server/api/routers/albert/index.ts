import { TRPCError } from "@trpc/server";
import { z } from "zod";
import readAlbertPrompt from "./readPrompt";
import { URL_MAX } from "~/forms/rules";
import { fetchPublicText } from "~/lib/publicFetch";
import { createTRPCRouter, userProtectedProcedure } from "~/server/api/trpc";

export interface AlbertResponse {
	service: { name: string | null; type: string | null; url: string | null };
	taux: string | null;
	publishedAt: string | null;
	rgaaVersion?: string | null;
	auditRealizedBy: string | null;
	responsibleEntity: string | null;
	compliantElements: string[];
	technologies: string[];
	testEnvironments: string[];
	usedTools: string[];
	nonCompliantElements: string | null;
	disproportionnedCharge: string | null;
	optionalElements: string | null;
	contact: { email: string | null; url: string | null };
	schema: { currentYearSchemaUrl: string | null };
}

function getRgaaVersion(rawVersion: string | null | undefined): string {
	if (!rawVersion) return "rgaa_4";

	const exactVersion = Math.floor(Number(rawVersion));

	return exactVersion ? `rgaa_${exactVersion}` : "rgaa_4";
}

async function downloadHtmlWithPlaywright(url: string): Promise<string> {
	return fetchPublicText(url, {
		headers: {
			"User-Agent":
				"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
		},
	});
}

const ALBERT_TIMEOUT_MS = 60_000;

async function extractAccessibilityRateWithAlbert(
	htmlContent: string,
): Promise<any> {
	const apiKey = process.env.ALBERT_API_KEY;
	const apiUrl =
		process.env.ALBERT_API_URL || "https://albert.api.etalab.gouv.fr";

	if (!apiKey) {
		throw new Error("ALBERT_API_KEY not configured");
	}

	const footerStart = htmlContent.indexOf("<footer");
	let footerContent = "";
	if (footerStart !== -1) {
		const footerClose = htmlContent.indexOf("</footer>", footerStart);
		if (footerClose !== -1) {
			footerContent = htmlContent
				.substring(footerStart, footerClose + 9)
				.substring(0, 5000);
		}
	}

	const mainStart = htmlContent.indexOf("<main");
	let mainContent = "";
	if (mainStart !== -1) {
		const mainClose = htmlContent.indexOf("</main>", mainStart);
		mainContent =
			mainClose !== -1
				? htmlContent.substring(mainStart, mainClose + 7)
				: htmlContent.substring(mainStart, mainStart + 20000);
	} else {
		mainContent = htmlContent.substring(0, 20000);
	}

	const relevantContent = `${footerContent}\n\n${mainContent.substring(0, 15000)}`;

	const albertPromptTemplate = readAlbertPrompt();

	const prompt = `${albertPromptTemplate}
  HTML :
  ${relevantContent}`;

	const payload = {
		model: "openweight-large",
		messages: [
			{
				role: "user",
				content: prompt,
			},
		],
		temperature: 0.1,
	};

	const response = await fetch(`${apiUrl}/v1/chat/completions`, {
		method: "POST",
		signal: AbortSignal.timeout(ALBERT_TIMEOUT_MS),
		headers: {
			Authorization: `Bearer ${apiKey}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		throw new Error(`Albert API error: ${response.statusText}`);
	}

	return await response.json();
}

/** The outermost `{…}` of the reply, found in linear time: model output is untrusted. */
const extractJsonObject = (content: string): string => {
	const start = content.indexOf("{");
	const end = content.lastIndexOf("}");
	return start !== -1 && end > start ? content.slice(start, end + 1) : content;
};

export function parseAlbertResponse(response: any): AlbertResponse | null {
	if (!response) {
		return null;
	}

	try {
		const content: string = response.choices[0].message.content;
		const result: any = JSON.parse(
			extractJsonObject(content).replaceAll("\n", " ").replaceAll("\r", ""),
		);

		return {
			service: {
				name: result.service?.name ?? result.service?.url ?? null,
				type: result.service?.type || null,
				url: result.service?.url || null,
			},
			taux: result.taux || null,
			rgaaVersion: getRgaaVersion(result.rgaaVersion) || null,
			auditRealizedBy: result.auditRealizedBy || null,
			publishedAt: result.publishedAt || null,
			responsibleEntity: result.responsibleEntity || null,
			compliantElements: Array.isArray(result.auditedPages)
				? result.auditedPages
				: [],
			technologies: Array.isArray(result.technologies)
				? result.technologies
				: [],
			testEnvironments: Array.isArray(result.testEnvironments)
				? result.testEnvironments
				: [],
			usedTools: Array.isArray(result.usedTools) ? result.usedTools : [],
			nonCompliantElements: result.nonCompliantElements || null,
			disproportionnedCharge: result.disproportionnedCharge || null,
			optionalElements: result.optionalElements || null,
			contact: {
				email: result.contact?.email || null,
				url: result.contact?.url || null,
			},
			schema: {
				currentYearSchemaUrl: result.schema?.currentYearSchemaUrl || null,
			},
		};
	} catch (error) {
		console.error("Error parsing Albert response:", error);
		return null;
	}
}

/**
 * Fetches the declaration page, asks Albert to extract its accessibility info,
 * and parses the response into the {@link AlbertResponse} shape. Throws on
 * fetch / API / parse failure. Shared by the `analyzeUrl` procedure
 * and `declaration.createFromUrlAnalysis`.
 */
export async function analyzeUrlWithAlbert(
	url: string,
): Promise<AlbertResponse> {
	try {
		const htmlContent = await downloadHtmlWithPlaywright(url);
		const albertResponse =
			await extractAccessibilityRateWithAlbert(htmlContent);
		const parsedResult = parseAlbertResponse(albertResponse);

		if (parsedResult === null) {
			throw new Error("Failed to parse Albert response");
		}

		return parsedResult;
	} catch (error) {
		if (error instanceof TRPCError) throw error;
		console.error("Albert analysis failed:", error);
		throw new TRPCError({
			code: "INTERNAL_SERVER_ERROR",
			message: "L’analyse de la page a échoué",
		});
	}
}

export const albertRouter = createTRPCRouter({
	analyzeUrl: userProtectedProcedure
		.input(z.object({ url: z.url().max(URL_MAX) }))
		.mutation(async ({ input }) => ({
			data: await analyzeUrlWithAlbert(input.url),
		})),
});
