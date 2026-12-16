const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
const monnaie = new Intl.NumberFormat('fr-FR', {
  style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2
});

export const formaterNombre = (valeur: number): string => nombre.format(valeur);
export const formaterEuros = (valeur: number): string => monnaie.format(valeur);
export const formaterTaux = (taux: number): string => `${Math.round(taux * 100)} %`;

/** pluriel(3, 'demande sélectionnée', 'demandes sélectionnées') → « 3 demandes sélectionnées » */
export const pluriel = (n: number, singulier: string, formePlurielle: string): string =>
  `${formaterNombre(n)} ${n > 1 ? formePlurielle : singulier}`;

/** Texte sans accents ni casse, pour les recherches. */
export const normaliser = (texte: string): string =>
  texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Vrai si tous les mots recherchés sont présents dans au moins un des champs. */
export const correspond = (recherche: string, ...champs: string[]): boolean => {
  const cible = normaliser(champs.join(' '));
  return normaliser(recherche).split(/\s+/).every(mot => cible.indexOf(mot) !== -1);
};

export const initiales = (nom: string): string =>
  nom.split(/\s+/).map(partie => partie.charAt(0)).slice(0, 2).join('').toUpperCase();

/** Valeurs distinctes triées selon l'ordre alphabétique français. */
export const unique = (valeurs: string[]): string[] =>
  Array.from(new Set(valeurs)).sort((a, b) => a.localeCompare(b, 'fr'));

export const nouvelId = (prefixe: string): string =>
  `${prefixe}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
