import type { InlineConfig, ResolvedConfig, UserConfig } from "vite";
export type { InlineConfig, UserConfig, ResolvedConfig };

export interface ScriptUserConfig extends UserConfig {
    entry?: string;
    loaderFile?: string;
    buildFile?: string;
    wsPort?: number;
}

export interface FuseConfig {
    root?: string;
    srcDir?: string;
    script?: ScriptUserConfig;
    app?: UserConfig;
}

export interface ResolvedFuseConfig {
    root: string;
    app: ResolvedConfig;
    script: ResolvedConfig;
}
