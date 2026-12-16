/**
 * Règles de calcul de l'application.
 * Aucun indicateur n'est stocké : tout est déduit des demandes et des formations.
 */
import { SEUILS_OCCUPATION } from '../config/regles';
import { ORDRE_STATUTS_DEMANDE } from '../modeles/statuts';
import {
  ICollaborateur, IDemande, IEtatTipi, IFormation, StatutDemande, StatutFormationAffiche
} from '../modeles/types';
import { anneeDe, moisDe } from './dates';

export type NiveauOccupation = 'confortable' | 'presqueComplete' | 'complete';

export interface IOccupation {
  capacite: number;
  inscrits: number;
  restantes: number;
  taux: number;
  niveau: NiveauOccupation;
}

/** Seule une demande approuvée et non annulée occupe une place. */
export const estInscriptionConfirmee = (demande: IDemande): boolean =>
  demande.statut === 'approuvee' && !demande.desistement;

export const estEnAttente = (demande: IDemande): boolean =>
  demande.statut === 'enAttenteManager' || demande.statut === 'enAttenteRH';

/** Nombre d'inscriptions confirmées par formation. */
export const compterInscrits = (demandes: IDemande[]): Record<string, number> => {
  const compte: Record<string, number> = {};
  demandes.forEach(d => {
    if (estInscriptionConfirmee(d)) {
      compte[d.formationId] = (compte[d.formationId] || 0) + 1;
    }
  });
  return compte;
};

/** Places restantes = capacité - inscriptions confirmées, jamais négatif. */
export const calculerOccupation = (capacite: number, inscrits: number): IOccupation => {
  const taux = capacite > 0 ? inscrits / capacite : 1;
  return {
    capacite,
    inscrits,
    restantes: Math.max(0, capacite - inscrits),
    taux,
    niveau:
      taux >= SEUILS_OCCUPATION.complete ? 'complete'
        : taux >= SEUILS_OCCUPATION.presqueComplete ? 'presqueComplete'
          : 'confortable'
  };
};

/** Statut affiché : les dates priment sur la saisie, sauf brouillon et annulation. */
export const statutAffiche = (formation: IFormation, jour: string): StatutFormationAffiche => {
  if (formation.statut === 'brouillon' || formation.statut === 'annulee') {
    return formation.statut;
  }
  if (formation.dateFin < jour) {
    return 'terminee';
  }
  return formation.dateDebut <= jour ? 'enCours' : formation.statut;
};

/** Formation à venir dont les inscriptions sont ouvertes. */
export const estOuverte = (formation: IFormation, jour: string): boolean =>
  statutAffiche(formation, jour) === 'ouverte';

export const estAVenir = (formation: IFormation, jour: string): boolean => {
  const statut = statutAffiche(formation, jour);
  return statut === 'ouverte' || statut === 'fermee';
};

/** Une formation en brouillon, terminée ou annulée n'accepte pas de nouvelle inscription. */
export const accepteInscription = (formation: IFormation, jour: string): boolean => {
  const statut = statutAffiche(formation, jour);
  return statut !== 'terminee' && statut !== 'annulee' && statut !== 'brouillon';
};

export interface IIndicateurs {
  formations: number;
  formationsAVenir: number;
  demandes: number;
  demandesAnnee: number;
  attenteManager: number;
  attenteRH: number;
  confirmees: number;
  desistements: number;
  placesDisponibles: number;
  sessionsOuvertes: number;
}

export const calculerIndicateurs = (
  etat: IEtatTipi, inscrits: Record<string, number>, jour: string
): IIndicateurs => {
  const ouvertes = etat.formations.filter(f => estOuverte(f, jour));
  const compter = (test: (d: IDemande) => boolean): number => etat.demandes.filter(test).length;
  return {
    formations: etat.formations.length,
    formationsAVenir: etat.formations.filter(f => estAVenir(f, jour)).length,
    demandes: etat.demandes.length,
    demandesAnnee: compter(d => anneeDe(d.dateDemande) === anneeDe(jour)),
    attenteManager: compter(d => d.statut === 'enAttenteManager'),
    attenteRH: compter(d => d.statut === 'enAttenteRH'),
    confirmees: compter(estInscriptionConfirmee),
    desistements: compter(d => d.statut === 'approuvee' && d.desistement),
    placesDisponibles: ouvertes.reduce(
      (total, f) => total + calculerOccupation(f.capacite, inscrits[f.id] || 0).restantes, 0),
    sessionsOuvertes: ouvertes.length
  };
};

export const repartirParStatut = (demandes: IDemande[]): { statut: StatutDemande; nombre: number }[] =>
  ORDRE_STATUTS_DEMANDE.map(statut => ({ statut, nombre: demandes.filter(d => d.statut === statut).length }));

/** Nombre de demandes déposées chaque mois de l'année (12 valeurs). */
export const demandesParMois = (demandes: IDemande[], annee: number): number[] => {
  const mois = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  demandes.forEach(d => {
    if (anneeDe(d.dateDemande) === annee) {
      mois[moisDe(d.dateDemande)]++;
    }
  });
  return mois;
};

export interface IClassement {
  intitule: string;
  demandes: number;
  participants: number;
}

/** Formations les plus demandées, toutes sessions confondues. */
export const classerFormations = (etat: IEtatTipi, limite: number): IClassement[] => {
  const intitules: Record<string, string> = {};
  etat.formations.forEach(f => { intitules[f.id] = f.intitule; });
  const cumul: Record<string, IClassement> = {};
  etat.demandes.forEach(d => {
    const intitule = intitules[d.formationId];
    if (!intitule) {
      return;
    }
    const ligne = cumul[intitule] || (cumul[intitule] = { intitule, demandes: 0, participants: 0 });
    ligne.demandes++;
    ligne.participants += estInscriptionConfirmee(d) ? 1 : 0;
  });
  return Object.keys(cumul).map(cle => cumul[cle])
    .sort((a, b) => b.demandes - a.demandes || a.intitule.localeCompare(b.intitule, 'fr'))
    .slice(0, limite);
};

/** Collaborateurs dont l'inscription à la session est confirmée. */
export const trouverInscrits = (etat: IEtatTipi, formationId: string): ICollaborateur[] =>
  etat.collaborateurs.filter(c => etat.demandes.some(d =>
    d.formationId === formationId && d.collaborateurId === c.id && estInscriptionConfirmee(d)));

/** Destinataire d'un message : un collaborateur connu, ou une adresse saisie dont le nom est déduit. */
export const trouverDestinataire = (etat: IEtatTipi, id: string): { id: string; nom: string; email: string } => {
  const connu = etat.collaborateurs.filter(c => c.id === id)[0];
  return connu || {
    id, email: id,
    nom: id.split('@')[0].split(/[._-]+/).filter(Boolean).map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(' ')
  };
};
