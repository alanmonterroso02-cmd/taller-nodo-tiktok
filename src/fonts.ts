/**
 * Carga de tipografías desde Google Fonts.
 * - Inter: composición educativa existente.
 * - Poppins 800: nueva composición vertical de TikTok.
 * Remotion espera a que las fuentes estén listas antes de renderizar.
 */
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";

const inter = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

const poppins = loadPoppins("normal", {
  weights: ["800"],
  subsets: ["latin"],
});

export const INTER = inter.fontFamily;
export const POPPINS = poppins.fontFamily;
