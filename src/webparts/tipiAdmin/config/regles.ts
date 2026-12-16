/**
 * Règles métier et réglages de la démonstration.
 * Modifier une valeur ici la répercute dans toute l'interface.
 */

/** Seuils de remplissage d'une formation (en proportion de la capacité). */
export const SEUILS_OCCUPATION = {
  /** À partir de ce taux, la formation est « presque complète » (orange). */
  presqueComplete: 0.8,
  /** À partir de ce taux, la formation est « complète » (rouge). */
  complete: 1
};

/** Nombre de lignes ajoutées à chaque fois que le défilement approche de la fin d'un tableau. */
export const LIGNES_PAR_LOT = 50;

/** Durée fictive de l'envoi d'une communication, en millisecondes. */
export const DUREE_SIMULATION_ENVOI = 1100;

/** Clé et version du stockage local. Incrémenter la version invalide les anciennes données. */
export const CLE_STOCKAGE = 'tipi-admin-poc';
export const VERSION_DONNEES = 1;

export const HORAIRES_PAR_DEFAUT = '09h00 – 17h30';
