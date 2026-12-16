/**
 * Charte TIPI : source unique des couleurs.
 *
 * Les couleurs sont ajoutées au thème Fluent UI, qui les publie sous forme de variables CSS
 * (`--tipiBleu`, `--tipiTaupe`…) sur l'application ET sur ses panneaux et modales. Les
 * fichiers SCSS n'utilisent que ces variables ; rien n'est appliqué au site SharePoint.
 *
 * Le bleu, le taupe et le beige sont relevés sur les captures de l'application actuelle.
 */
import { BrandVariants, createLightTheme, Theme } from '@fluentui/react-components';

export const COULEURS = {
  tipiBleu: '#0a3b93',
  tipiBleuNuit: '#072b6b',
  tipiBleuVif: '#2f62c4',
  tipiBleuPale: '#eaf0fa',
  tipiTaupe: '#8a7b60',
  tipiTaupeFonce: '#675a42',
  tipiBeige: '#c4bdaf',
  tipiBeigePale: '#f1ede5',
  tipiFond: '#f8f7f4',
  tipiBlanc: '#ffffff',
  tipiTrait: '#e5e0d6',
  tipiEncre: '#1c2434',
  tipiEncreDouce: '#586073',
  // Couleurs d'état : teinte vive pour les graphiques et jauges, foncée pour le texte, pâle pour les fonds.
  tipiOrange: '#b8801f',
  tipiOrangeTexte: '#7a540c',
  tipiOrangePale: '#fbf1de',
  tipiVert: '#1f9a72',
  tipiVertTexte: '#126447',
  tipiVertPale: '#e4f4ed',
  tipiRouge: '#c43d3d',
  tipiRougeTexte: '#9a2828',
  tipiRougePale: '#fbe9e8'
};

/** Nuancier construit autour du bleu TIPI (80 = couleur de marque). */
const NUANCIER: BrandVariants = {
  10: '#020714', 20: '#051738', 30: '#06225a', 40: '#072b6b',
  50: '#08307a', 60: '#093586', 70: '#09388d', 80: '#0a3b93',
  90: '#2250a6', 100: '#2f62c4', 110: '#4d79cf', 120: '#6b90d9',
  130: '#8aa7e2', 140: '#a9beea', 150: '#c8d6f2', 160: '#eaf0fa'
};

export const THEME_TIPI: Theme & typeof COULEURS = {
  ...createLightTheme(NUANCIER),
  fontFamilyBase: "'Segoe UI Variable Text', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif",
  colorNeutralForeground1: COULEURS.tipiEncre,
  colorNeutralForeground2: '#3a4356',
  colorNeutralForeground3: COULEURS.tipiEncreDouce,
  colorNeutralStroke1: '#d5cfc3',
  colorNeutralStroke1Hover: COULEURS.tipiTaupe,
  colorNeutralStrokeAccessible: COULEURS.tipiTaupe,
  borderRadiusMedium: '8px',
  borderRadiusLarge: '10px',
  borderRadiusXLarge: '16px',
  ...COULEURS
};
