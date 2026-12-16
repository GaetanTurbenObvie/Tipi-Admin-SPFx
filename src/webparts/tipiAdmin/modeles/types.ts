/** Types métier partagés par toute l'application. Les dates sont au format ISO (aaaa-mm-jj). */

export type Trimestre = 'T1' | 'T2' | 'T3' | 'T4';

/** Statut saisi par l'administrateur. « Terminée » et « En cours » sont déduits des dates. */
export type StatutFormation = 'brouillon' | 'ouverte' | 'fermee' | 'annulee';
export type StatutFormationAffiche = StatutFormation | 'enCours' | 'terminee';

export type StatutDemande = 'enAttenteManager' | 'enAttenteRH' | 'approuvee' | 'rejetee';
export type NiveauValidation = 'manager' | 'rh';

export interface ICollaborateur {
  id: string;
  nom: string;
  email: string;
  direction: string;
  manager: string;
}

export interface IFormation {
  id: string;
  intitule: string;
  theme: string;
  sousRubrique: string;
  description: string;
  organisme: string;
  dateDebut: string;
  dateFin: string;
  dureeHeures: number;
  annee: number;
  trimestre: Trimestre;
  horaires: string;
  lieu: string;
  capacite: number;
  coutPrevisionnel: number;
  coutPedagogique: number;
  coutAnnexes: number;
  statut: StatutFormation;
  commentaires: string;
}

export interface IDemande {
  id: string;
  collaborateurId: string;
  formationId: string;
  dateDemande: string;
  statut: StatutDemande;
  manager: string;
  /** Niveau auquel la demande a été rejetée. */
  niveauRejet?: NiveauValidation;
  motifRejet?: string;
  dateValidationManager?: string;
  dateValidationRH?: string;
  /** Inscription validée puis annulée par le collaborateur : la place est libérée. */
  desistement: boolean;
  heuresCommandees?: number;
  heuresRealisees?: number;
  coutPedagogique: number;
  coutAnnexes: number;
  numeroSap: string;
  commentaire: string;
}

export type ModeleId = 'nouvelle' | 'places' | 'confirmation' | 'rappel' | 'modification';

export interface ICommunication {
  id: string;
  /** Date et heure ISO complètes. */
  date: string;
  modeleId: ModeleId;
  formationId: string;
  objet: string;
  corps: string;
  /** Identifiants de collaborateurs, ou adresses email saisies. */
  destinataires: string[];
  auteur: string;
}

export type TypeAction =
  | 'demande'
  | 'approbation'
  | 'rejet'
  | 'creation'
  | 'modification'
  | 'communication';

export interface IEntreeHistorique {
  id: string;
  /** Date et heure ISO complètes. */
  date: string;
  type: TypeAction;
  formationId?: string;
  collaborateurId?: string;
  demandeId?: string;
  communicationId?: string;
  description: string;
  statut: string;
  auteur: string;
  /** Vrai pour une action réalisée pendant la démonstration. */
  session: boolean;
}

/** État complet de l'application : c'est lui qui est persisté. */
export interface IEtatTipi {
  version: number;
  collaborateurs: ICollaborateur[];
  formations: IFormation[];
  demandes: IDemande[];
  communications: ICommunication[];
  historique: IEntreeHistorique[];
}
