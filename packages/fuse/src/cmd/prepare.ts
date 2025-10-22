import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const outputDir = resolve(process.cwd(), ".fuse");

const files: Record<string, string> = {
    "eslint.config.js": `export default {
  extends: [],
};
`,
    "biome.json": `{
  "linter": {
    "enabled": true
  }
}
`,
};

export async function runPrepare(): Promise<void> {
    await mkdir(outputDir, { recursive: true });
    await Promise.all(
        Object.entries(files).map(async ([name, content]) => {
            const filePath = resolve(outputDir, name);
            await writeFile(filePath, content, "utf8");
        }),
    );
    console.log(`Prepared config files in ${outputDir}`);
}


