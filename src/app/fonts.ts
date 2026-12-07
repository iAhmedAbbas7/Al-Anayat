import { Archivo, Geist, Geist_Mono } from "next/font/google";

/**
 * The site's typefaces, defined once and shared by the root layout and the global error page
 * (which replaces the layout and renders its own document).
 */
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
/** Wide display face echoing the logo's extended wordmark (variable width axis). */
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

/** Classes that expose the fonts as CSS variables; set on <html>. */
export const fontVariables = `${geistSans.variable} ${geistMono.variable} ${archivo.variable}`;
