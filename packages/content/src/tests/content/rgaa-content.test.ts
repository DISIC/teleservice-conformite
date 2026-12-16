import path from "node:path";
import { describe, it } from "vitest";
import { checkContent } from "~/index";
import { formatProblem } from "~/problems";

const CONTENT_DIR = path.join(
	import.meta.dirname,
	"../../../../../rgaa/content",
);

describe("rgaa/content", () => {
	it("passes the checks", () => {
		const result = checkContent(CONTENT_DIR);
		if (!result.ok) {
			throw new Error(
				result.problems.map((p) => formatProblem(p, "rgaa/content")).join("\n"),
			);
		}
	});
});
