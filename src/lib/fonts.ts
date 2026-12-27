import { Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";

// Not preloaded: each page then downloads only the letters and weights it shows,
// and the photo at the top does not wait behind eight font files.
const alexandria = Alexandria({ subsets: ["arabic", "latin"], weight: ["600", "700"], variable: "--font-alexandria", preload: false });
const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600"], variable: "--font-plex", preload: false });

export const fontVariables = `${alexandria.variable} ${plex.variable}`;
