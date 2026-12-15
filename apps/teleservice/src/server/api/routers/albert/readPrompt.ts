import fs from "node:fs";
import path from "node:path";

let cachedPrompt: string | null = null;

export default function readAlbertPrompt(): string {
	if (cachedPrompt !== null) {
		return cachedPrompt;
	}

	const absoluteFilePath = path.join(
		process.cwd(),
		"src/server/api/routers/albert/prompt.md",
	);

	cachedPrompt = fs.readFileSync(absoluteFilePath, "utf-8");
	return cachedPrompt;
}
