import { HORAIRES_PAR_DEFAUT } from '../../config/regles';
import { IFormation, StatutFormation, Trimestre } from '../../modeles/types';

/** Valeurs du formulaire : tous les champs sont des textes pendant la saisie. */
export interface ISaisieFormation {
  intitule: string;
  theme: string;
  sousRubrique: string;
  description: string;
  organisme: string;
  dateDebut: string;
  dateFin: string;
  dureeHeures: string;
  annee: string;
  trimestre: string;
  horaires: string;
  lieu: string;
  capacite: string;
  coutPrevisionnel: string;
  coutPedagogique: string;
  coutAnnexes: string;
  statut: string;
  commentaires: string;
}

export type ErreursFormation = Partial<Record<keyof ISaisieFormation, string>>;

const SAISIE_VIDE: ISaisieFormation = {
  intitule: '', theme: '', sousRubrique: '', description: '', organisme: '', dateDebut: '', dateFin: '',
  dureeHeures: '', annee: '', trimestre: '', horaires: HORAIRES_PAR_DEFAUT, lieu: '', capacite: '',
  coutPrevisionnel: '', coutPedagogique: '', coutAnnexes: '', statut: 'ouverte', commentaires: ''
};

export const versSaisie = (f: IFormation | undefined): ISaisieFormation => {
  if (!f) {
    return SAISIE_VIDE;
  }
  const saisie: ISaisieFormation = { ...SAISIE_VIDE };
  (Object.keys(saisie) as (keyof ISaisieFormation)[]).forEach(champ => { saisie[champ] = String(f[champ]); });
  return saisie;
};

const nombre = (texte: string): number => Number(texte.replace(',', '.') || 0);

export const versFormation = (s: ISaisieFormation, id: string): IFormation => ({
  id,
  intitule: s.intitule.trim(),
  theme: s.theme.trim(),
  sousRubrique: s.sousRubrique.trim(),
  description: s.description.trim(),
  organisme: s.organisme.trim(),
  dateDebut: s.dateDebut,
  dateFin: s.dateFin,
  dureeHeures: nombre(s.dureeHeures),
  annee: Number(s.annee),
  trimestre: s.trimestre as Trimestre,
  horaires: s.horaires.trim(),
  lieu: s.lieu.trim(),
  capacite: Number(s.capacite),
  coutPrevisionnel: nombre(s.coutPrevisionnel),
  coutPedagogique: nombre(s.coutPedagogique),
  coutAnnexes: nombre(s.coutAnnexes),
  statut: s.statut as StatutFormation,
  commentaires: s.commentaires.trim()
});

const OBLIGATOIRES: [keyof ISaisieFormation, string][] = [
  ['intitule', 'Saisissez un intitulé.'],
  ['theme', 'Choisissez un thème.'],
  ['sousRubrique', 'Indiquez une sous-rubrique.'],
  ['organisme', 'Indiquez un organisme.'],
  ['dateDebut', 'Indiquez une date de début.'],
  ['dateFin', 'Indiquez une date de fin.'],
  ['dureeHeures', 'Indiquez la durée.'],
  ['annee', 'Choisissez une année.'],
  ['trimestre', 'Choisissez un trimestre.'],
  ['capacite', 'Indiquez le nombre de places.'],
  ['coutPrevisionnel', 'Indiquez un coût, 0 si la formation est gratuite.']
];

const MONTANTS: (keyof ISaisieFormation)[] = ['coutPrevisionnel', 'coutPedagogique', 'coutAnnexes'];

/** Validation locale. La capacité ne peut pas descendre sous le nombre d'inscriptions confirmées. */
export const validerFormation = (
  s: ISaisieFormation, options: { creation: boolean; inscrits: number; jour: string }
): ErreursFormation => {
  const erreurs: ErreursFormation = {};
  OBLIGATOIRES.forEach(([champ, message]) => {
    if (!s[champ].trim()) {
      erreurs[champ] = message;
    }
  });

  if (!erreurs.dateDebut && !erreurs.dateFin) {
    if (s.dateFin < s.dateDebut) {
      erreurs.dateFin = 'La date de fin précède la date de début.';
    } else if (options.creation && s.dateDebut < options.jour) {
      erreurs.dateDebut = 'Cette date est déjà passée.';
    }
  }
  if (!erreurs.dureeHeures && !(nombre(s.dureeHeures) > 0)) {
    erreurs.dureeHeures = 'La durée doit être supérieure à 0.';
  }
  if (!erreurs.capacite) {
    if (!/^\d+$/.test(s.capacite.trim()) || Number(s.capacite) < 1) {
      erreurs.capacite = 'Saisissez un nombre entier supérieur à 0.';
    } else if (Number(s.capacite) < options.inscrits) {
      erreurs.capacite = `Minimum ${options.inscrits} : ces inscriptions sont déjà confirmées.`;
    }
  }
  MONTANTS.forEach(champ => {
    if (!erreurs[champ] && !(nombre(s[champ]) >= 0)) {
      erreurs[champ] = 'Saisissez un montant positif.';
    }
  });
  return erreurs;
};
