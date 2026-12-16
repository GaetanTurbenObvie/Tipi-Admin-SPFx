import { IDemande } from '../../modeles/types';

/** Champs de suivi modifiables ; les nombres restent des textes pendant la saisie. */
export interface ISuivi {
  manager: string;
  heuresCommandees: string;
  heuresRealisees: string;
  coutPedagogique: string;
  coutAnnexes: string;
  numeroSap: string;
  commentaire: string;
  desistement: boolean;
}

export type ChampNombre = 'heuresCommandees' | 'heuresRealisees' | 'coutPedagogique' | 'coutAnnexes';
export const CHAMPS_NOMBRE: ChampNombre[] = ['heuresCommandees', 'heuresRealisees', 'coutPedagogique', 'coutAnnexes'];

const enTexte = (valeur: number | undefined): string => (valeur === undefined ? '' : String(valeur));
const enNombre = (texte: string): number | undefined =>
  (texte.trim() === '' ? undefined : Number(texte.replace(',', '.')));

export const estInvalide = (texte: string): boolean => {
  const n = enNombre(texte);
  return n !== undefined && !(n >= 0);
};

export const versSuivi = (d: IDemande): ISuivi => ({
  manager: d.manager,
  heuresCommandees: enTexte(d.heuresCommandees),
  heuresRealisees: enTexte(d.heuresRealisees),
  coutPedagogique: enTexte(d.coutPedagogique),
  coutAnnexes: enTexte(d.coutAnnexes),
  numeroSap: d.numeroSap,
  commentaire: d.commentaire,
  desistement: d.desistement
});

export const appliquerSuivi = (d: IDemande, s: ISuivi): IDemande => ({
  ...d,
  manager: s.manager,
  heuresCommandees: enNombre(s.heuresCommandees),
  heuresRealisees: enNombre(s.heuresRealisees),
  coutPedagogique: enNombre(s.coutPedagogique) || 0,
  coutAnnexes: enNombre(s.coutAnnexes) || 0,
  numeroSap: s.numeroSap.trim(),
  commentaire: s.commentaire.trim(),
  desistement: s.desistement
});
