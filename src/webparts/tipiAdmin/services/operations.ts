/**
 * Opérations métier. Ce sont des fonctions pures : elles reçoivent un état et
 * retournent le nouvel état accompagné d'un résultat, sans effet de bord.
 */
import { STATUTS_DEMANDE, STATUTS_FORMATION } from '../modeles/statuts';
import { ICommunication, IDemande, IEntreeHistorique, IEtatTipi, IFormation } from '../modeles/types';
import { construireVariables, remplacerVariables } from '../templates/rendreEmail';
import { accepteInscription, calculerOccupation, compterInscrits, estEnAttente } from '../utilitaires/calculs';
import { formaterDate, versIso } from '../utilitaires/dates';
import { nouvelId, pluriel } from '../utilitaires/format';

/** Auteur et moment de l'action. */
export interface IContexteAction {
  auteur: string;
  maintenant: Date;
}

export interface IResultat<T> {
  etat: IEtatTipi;
  resultat: T;
}

const entree = (
  ctx: IContexteAction,
  donnees: Pick<IEntreeHistorique, 'type' | 'description' | 'statut'> & Partial<IEntreeHistorique>
): IEntreeHistorique => ({
  id: nouvelId('H'),
  date: ctx.maintenant.toISOString(),
  auteur: ctx.auteur,
  session: true,
  ...donnees
});

// ---------------------------------------------------------------- Approbations

export interface IBilanApprobation {
  /** Demandes validées au niveau manager, transmises aux RH. */
  versRH: IDemande[];
  /** Demandes validées par les RH : inscriptions confirmées. */
  confirmees: IDemande[];
  /** Demandes laissées en attente car la session est complète, terminée ou annulée. */
  bloquees: IDemande[];
}

/**
 * Détermine l'effet d'une approbation sans l'appliquer (utilisé par la modale).
 * Les places sont attribuées par ordre de dépôt ; une validation RH ne peut jamais
 * dépasser la capacité de la formation.
 */
export const evaluerApprobation = (etat: IEtatTipi, ids: string[], jour: string): IBilanApprobation => {
  const inscrits = compterInscrits(etat.demandes);
  const bilan: IBilanApprobation = { versRH: [], confirmees: [], bloquees: [] };
  etat.demandes
    .filter(d => ids.indexOf(d.id) !== -1 && estEnAttente(d))
    .sort((a, b) => a.dateDemande.localeCompare(b.dateDemande))
    .forEach(d => {
      const formation = etat.formations.filter(f => f.id === d.formationId)[0];
      if (!formation || !accepteInscription(formation, jour)) {
        bilan.bloquees.push(d);
      } else if (d.statut === 'enAttenteManager') {
        bilan.versRH.push(d);
      } else if ((inscrits[formation.id] || 0) < formation.capacite) {
        inscrits[formation.id] = (inscrits[formation.id] || 0) + 1;
        bilan.confirmees.push(d);
      } else {
        bilan.bloquees.push(d);
      }
    });
  return bilan;
};

export const approuver = (etat: IEtatTipi, ids: string[], ctx: IContexteAction): IResultat<IBilanApprobation> => {
  const jour = versIso(ctx.maintenant);
  const bilan = evaluerApprobation(etat, ids, jour);
  const historique: IEntreeHistorique[] = [];
  const demandes = etat.demandes.map((d): IDemande => {
    const cible = { formationId: d.formationId, collaborateurId: d.collaborateurId, demandeId: d.id };
    if (bilan.versRH.indexOf(d) !== -1) {
      historique.push(entree(ctx, {
        ...cible, type: 'approbation', statut: STATUTS_DEMANDE.enAttenteRH.libelle,
        description: 'Validation du niveau manager, transmission au service RH'
      }));
      return { ...d, statut: 'enAttenteRH', dateValidationManager: jour };
    }
    if (bilan.confirmees.indexOf(d) !== -1) {
      const formation = etat.formations.filter(f => f.id === d.formationId)[0];
      historique.push(entree(ctx, {
        ...cible, type: 'approbation', statut: STATUTS_DEMANDE.approuvee.libelle,
        description: 'Validation RH, inscription confirmée'
      }));
      return {
        ...d, statut: 'approuvee', dateValidationRH: jour,
        heuresCommandees: d.heuresCommandees || formation.dureeHeures
      };
    }
    return d;
  });
  return { etat: { ...etat, demandes, historique: historique.concat(etat.historique) }, resultat: bilan };
};

export const rejeter = (
  etat: IEtatTipi, ids: string[], motif: string, ctx: IContexteAction
): IResultat<number> => {
  const jour = versIso(ctx.maintenant);
  const historique: IEntreeHistorique[] = [];
  const demandes = etat.demandes.map((d): IDemande => {
    if (ids.indexOf(d.id) === -1 || !estEnAttente(d)) {
      return d;
    }
    const manager = d.statut === 'enAttenteManager';
    historique.push(entree(ctx, {
      type: 'rejet', formationId: d.formationId, collaborateurId: d.collaborateurId, demandeId: d.id,
      description: `Rejet au niveau ${manager ? 'manager' : 'RH'}. Motif : ${motif}`,
      statut: STATUTS_DEMANDE.rejetee.libelle
    }));
    return {
      ...d,
      statut: 'rejetee',
      niveauRejet: manager ? 'manager' : 'rh',
      motifRejet: motif,
      dateValidationManager: manager ? jour : d.dateValidationManager,
      dateValidationRH: manager ? undefined : jour
    };
  });
  return {
    etat: { ...etat, demandes, historique: historique.concat(etat.historique) },
    resultat: historique.length
  };
};

// ---------------------------------------------------------------- Formations

export const creerFormation = (
  etat: IEtatTipi, saisie: IFormation, ctx: IContexteAction
): IResultat<IFormation> => {
  const formation: IFormation = { ...saisie, id: nouvelId('F') };
  const trace = entree(ctx, {
    type: 'creation', formationId: formation.id,
    description: `Formation créée, ${pluriel(formation.capacite, 'place', 'places')}`,
    statut: STATUTS_FORMATION[formation.statut].libelle
  });
  return {
    etat: {
      ...etat,
      formations: [formation].concat(etat.formations),
      historique: [trace].concat(etat.historique)
    },
    resultat: formation
  };
};

const LIBELLES_CHAMPS: Partial<Record<keyof IFormation, string>> = {
  intitule: 'intitulé', theme: 'thème', sousRubrique: 'sous-rubrique', description: 'description',
  organisme: 'organisme', dureeHeures: 'durée', horaires: 'horaires', lieu: 'lieu',
  coutPrevisionnel: 'coût prévisionnel', coutPedagogique: 'coût pédagogique', coutAnnexes: 'coûts annexes',
  commentaires: 'commentaires'
};

/** Décrit en clair les différences entre deux versions d'une formation. */
const decrireModifications = (avant: IFormation, apres: IFormation): string => {
  const details: string[] = [];
  if (avant.dateDebut !== apres.dateDebut || avant.dateFin !== apres.dateFin) {
    details.push(`dates (${formaterDate(avant.dateDebut)} → ${formaterDate(apres.dateDebut)})`);
  }
  if (avant.annee !== apres.annee || avant.trimestre !== apres.trimestre) {
    details.push(`période (${avant.trimestre} ${avant.annee} → ${apres.trimestre} ${apres.annee})`);
  }
  if (avant.capacite !== apres.capacite) {
    details.push(`places (${avant.capacite} → ${apres.capacite})`);
  }
  if (avant.statut !== apres.statut) {
    details.push(`statut (${STATUTS_FORMATION[avant.statut].libelle} → ${STATUTS_FORMATION[apres.statut].libelle})`);
  }
  (Object.keys(LIBELLES_CHAMPS) as (keyof IFormation)[]).forEach(champ => {
    if (avant[champ] !== apres[champ]) {
      details.push(LIBELLES_CHAMPS[champ] as string);
    }
  });
  return details.join(', ');
};

export interface IBilanModification {
  modifiee: boolean;
  /** Vrai si un changement concerne directement les inscrits (dates, horaires, lieu). */
  organisationModifiee: boolean;
}

export const modifierFormation = (
  etat: IEtatTipi, formation: IFormation, ctx: IContexteAction
): IResultat<IBilanModification> => {
  const avant = etat.formations.filter(f => f.id === formation.id)[0];
  const description = avant ? decrireModifications(avant, formation) : '';
  if (!description) {
    return { etat, resultat: { modifiee: false, organisationModifiee: false } };
  }
  const trace = entree(ctx, {
    type: 'modification', formationId: formation.id,
    description: `Formation modifiée : ${description}`, statut: STATUTS_FORMATION[formation.statut].libelle
  });
  return {
    etat: {
      ...etat,
      formations: etat.formations.map(f => (f.id === formation.id ? formation : f)),
      historique: [trace].concat(etat.historique)
    },
    resultat: {
      modifiee: true,
      organisationModifiee: avant.dateDebut !== formation.dateDebut || avant.dateFin !== formation.dateFin ||
        avant.horaires !== formation.horaires || avant.lieu !== formation.lieu
    }
  };
};

// ---------------------------------------------------------------- Inscriptions

export const modifierDemande = (
  etat: IEtatTipi, demande: IDemande, ctx: IContexteAction
): IResultat<boolean> => {
  const avant = etat.demandes.filter(d => d.id === demande.id)[0];
  if (!avant || JSON.stringify(avant) === JSON.stringify(demande)) {
    return { etat, resultat: false };
  }
  const trace = entree(ctx, {
    type: 'modification', formationId: demande.formationId,
    collaborateurId: demande.collaborateurId, demandeId: demande.id,
    description: avant.desistement === demande.desistement
      ? "Informations de suivi de l'inscription modifiées"
      : demande.desistement ? 'Désistement enregistré, place libérée' : 'Désistement annulé, inscription rétablie',
    statut: STATUTS_DEMANDE[demande.statut].libelle
  });
  return {
    etat: {
      ...etat,
      demandes: etat.demandes.map(d => (d.id === demande.id ? demande : d)),
      historique: [trace].concat(etat.historique)
    },
    resultat: true
  };
};

// ---------------------------------------------------------------- Communications

/** Enregistre une communication simulée : aucun message ne quitte le navigateur. */
export const enregistrerCommunication = (
  etat: IEtatTipi,
  saisie: Omit<ICommunication, 'id' | 'date' | 'auteur'>,
  ctx: IContexteAction
): IResultat<ICommunication> => {
  const communication: ICommunication = {
    ...saisie, id: nouvelId('C'), date: ctx.maintenant.toISOString(), auteur: ctx.auteur
  };
  // L'historique affiche l'objet tel que reçu, et non le modèle avec ses variables.
  const formation = etat.formations.filter(f => f.id === saisie.formationId)[0];
  const objet = formation
    ? remplacerVariables(saisie.objet, construireVariables(
      formation, calculerOccupation(formation.capacite, compterInscrits(etat.demandes)[formation.id] || 0).restantes, 'collaborateur'))
    : saisie.objet;
  const trace = entree(ctx, {
    type: 'communication', formationId: communication.formationId, communicationId: communication.id,
    description: `« ${objet} » : envoi simulé à ${pluriel(communication.destinataires.length, 'destinataire', 'destinataires')}`,
    statut: 'Envoi simulé'
  });
  return {
    etat: {
      ...etat,
      communications: [communication].concat(etat.communications),
      historique: [trace].concat(etat.historique)
    },
    resultat: communication
  };
};
