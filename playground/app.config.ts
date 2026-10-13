import reactRefresh from "@vitejs/plugin-react";
import { createApp } from "vinxi";

import { tanstackFileRoutes } from "./lib/file-router.js";
import { references } from "@vinxi/plugin-references";

export default createApp({
    routers: [
        {
            name: "public",
            type: "static",
            dir: "./public",
        },
        {
            name: "client",
            type: "client",
            handler: "./index.html",
            base: "/",
            routes: tanstackFileRoutes({
                dir: "./app/pages",
            }),
            target: "browser",
            plugins: () => [references.clientRouterPlugin(), reactRefresh()],
        },
    ],
});




