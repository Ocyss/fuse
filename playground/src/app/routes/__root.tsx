/// <reference types="vite/client" />

import { HeroUIProvider } from "@heroui/react";
import { createRootRoute, HeadContent, Outlet } from "@tanstack/react-router";
import type { ReactNode } from "react";
import globalsCss from "../globals.css?url";

export const Route = createRootRoute({
	// head: () => ({
	// 	meta: [
	// 		{
	// 			charSet: "utf-8",
	// 		},
	// 		{
	// 			name: "viewport",
	// 			content: "width=device-width, initial-scale=1",
	// 		},
	// 		{
	// 			title: "TanStack Start Starter",
	// 		},
	// 	],
	// 	links: [{ rel: "stylesheet", href: globalsCss }],
	// }),
	component: RootComponent,
});


function RootComponent() {
	return (
		// <html lang="en">
		// 	<head>
		// 		<meta charSet="utf-8" />
		// 		<meta name="viewport" content="width=device-width, initial-scale=1" />
		// 		<link rel="icon" href="data:image/x-icon;base64,AA" />
		// 		<HeadContent />
		// 	</head>
		// 	<body className="antialiased">
				<HeroUIProvider><Outlet /></HeroUIProvider>
				
			// </body>
		// </html> 
	);
}


