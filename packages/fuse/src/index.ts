import { createBuildCommand } from "./cmd/build";
import { createDevCommand } from "./cmd/dev";
import { runPrepare } from "./cmd/prepare";

export { defineFuseConfig } from "./config";

const commands = new Map<string, () => Promise<void>>([
    ["dev", async () => createDevCommand()],
    ["build", async () => createBuildCommand()],
    ["prepare", async () => runPrepare()],
]);

async function run() {
    const cmd = process.argv[2] as string | undefined;
    const action = commands.get(cmd ?? "prepare");
    if (!action) {
        console.error(`Unknown command: ${cmd}`);
        process.exit(1);
    }
    await action();
}

run().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
});
