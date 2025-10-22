import type { ServerResponse } from "node:http";
import type { Plugin, ResolvedConfig } from "vite";
import type { ScriptUserConfig } from "../../types";

const urlPrefix = "/__vite-plugin-monkey.";
const gmApiPath = `${urlPrefix}gm.api.js`;
const entryPath = `${urlPrefix}entry.js`;
const pullPath = `${urlPrefix}pull.js`;

const restartStoreKey = "__vite_plugin_monkey_install_url";
const localHost = "127.0.0.1";
const localOrigin = `http://${localHost}`;

export const safeURL = (
    url: string | URL | undefined | null,
    base?: string | URL,
): URL | undefined => {
    if (!url) return undefined;
    try {
        return new URL(url, base);
    } catch {
        return;
    }
};

// biome-ignore lint/suspicious/noExplicitAny: any
export const stringifyFunction = <T extends (...args: any[]) => any>(
    fn: T,
    ...args: Parameters<T>
) => {
    return `;(${fn.toString()})(${args.map((v) => JSON.stringify(v)).join(",")});`;
};


export const serverInjectFn = (entrySrc: string) => {
    const key = `__monkeyWindow-${new URL(entrySrc).origin}`;
    // @ts-expect-error document[key] is not typed
    document[key] = window;

    const script = document.createElement("script");
    script.type = "module";
    // @ts-expect-error use chrome trustedTypes, see #205
    if (window.trustedTypes) {
        // @ts-expect-error window.trustedTypes is not typed
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        const policy = window.trustedTypes.createPolicy(key, {
            createScriptURL: (input: unknown) => input,
        });
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        script.src = policy.createScriptURL(entrySrc);
    } else {
        script.src = entrySrc;
    }
    document.head.append(script);
};


export const serverFactory = (): Plugin => {
    let viteConfig: ResolvedConfig;
    return {
        name: "monkey:server",
        apply: "serve",
        async config(userConfig) {
            return {
                preview: {
                    host: userConfig.preview?.host ?? localHost,
                    cors: true,
                },
                server: {
                    host: userConfig.server?.host ?? localHost,
                    open: false,
                    cors: true,
                },
            };
        },
        async configResolved(resolvedConfig) {
            viteConfig = resolvedConfig;
        },
        async configureServer(server) {
            // https://github.com/lisonge/vite-plugin-monkey/issues/205
            server.middlewares.use((_, res, next) => {
                const name = "access-control-allow-private-network";
                if (!res.hasHeader(name)) {
                    res.setHeader(name, "true");
                }
                next();
            });

            const setScriptHeader = (res: ServerResponse) => {
                res.setHeader("access-control-allow-origin", "*");
                res.setHeader("content-type", "application/javascript");
            };

            server.middlewares.use((req, res, next) => {
                if (
                    !(req.method === "GET" && req.url && req.url.startsWith(urlPrefix))
                ) {
                    next();
                    return;
                }
                const url = new URL(req.url, localOrigin);
                if (url.pathname === entryPath) {
                    setScriptHeader(res);
                } else if (url.pathname === pullPath) {
                    setScriptHeader(res);
                    res.end(
                        Buffer.from(
                            url.searchParams.get("text") ?? "",
                            "base64url",
                        ).toString("utf-8"),
                    );
                } else if (url.pathname === gmApiPath) {
                    setScriptHeader(res);
                    res.end("");
                } else {
                    next();
                }
            });
        },
    };
};
