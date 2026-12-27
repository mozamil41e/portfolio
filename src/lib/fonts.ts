import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";

const alexandria = Alexandria({ subsets: ["arabic", "latin"], weight: ["600", "700"], variable: "--font-alexandria" });
const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600"], variable: "--font-plex" });

export const fontVariables = `${alexandria.variable} ${plex.variable}`;
