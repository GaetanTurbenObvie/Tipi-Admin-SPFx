import { StatutDemande, StatutFormationAffiche, TypeAction } from './types';

/** Tonalités visuelles disponibles pour les badges (voir commun.module.scss). */
export type Tonalite = 'orange' | 'bleu' | 'vert' | 'rouge' | 'taupe' | 'neutre';

export interface IDefinitionStatut {
  libelle: string;
  tonalite: Tonalite;
}

export const STATUTS_DEMANDE: Record<StatutDemande, IDefinitionStatut> = {
  enAttenteManager: { libelle: 'En attente manager', tonalite: 'orange' },
  enAttenteRH: { libelle: 'En attente RH', tonalite: 'bleu' },
  approuvee: { libelle: 'Approuvée', tonalite: 'vert' },
  rejetee: { libelle: 'Rejetée', tonalite: 'rouge' }
};

export const ORDRE_STATUTS_DEMANDE: StatutDemande[] = ['enAttenteManager', 'enAttenteRH', 'approuvee', 'rejetee'];

export const STATUTS_FORMATION: Record<StatutFormationAffiche, IDefinitionStatut> = {
  brouillon: { libelle: 'Brouillon', tonalite: 'taupe' },
  ouverte: { libelle: 'Inscriptions ouvertes', tonalite: 'bleu' },
  fermee: { libelle: 'Inscriptions closes', tonalite: 'orange' },
  enCours: { libelle: 'En cours', tonalite: 'vert' },
  terminee: { libelle: 'Terminée', tonalite: 'neutre' },
  annulee: { libelle: 'Annulée', tonalite: 'rouge' }
};

export const TYPES_ACTION: Record<TypeAction, IDefinitionStatut> = {
  demande: { libelle: 'Demande', tonalite: 'taupe' },
  approbation: { libelle: 'Approbation', tonalite: 'vert' },
  rejet: { libelle: 'Rejet', tonalite: 'rouge' },
  creation: { libelle: 'Création', tonalite: 'bleu' },
  modification: { libelle: 'Modification', tonalite: 'orange' },
  communication: { libelle: 'Communication', tonalite: 'bleu' }
};
