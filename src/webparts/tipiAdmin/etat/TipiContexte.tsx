/**
 * État applicatif partagé.
 * Toutes les pages lisent les mêmes données : une action effectuée dans une section
 * est immédiatement visible dans les autres.
 */
import * as React from 'react';
import {
  Link, Toast, ToastBody, Toaster, ToastFooter, ToastTitle, useId, useToastController
} from '@fluentui/react-components';
import {
  ICollaborateur, ICommunication, IDemande, IEtatTipi, IFormation, ModeleId, StatutDemande
} from '../modeles/types';
import { IDepotTipi } from '../services/IDepotTipi';
import * as operations from '../services/operations';
import { calculerIndicateurs, calculerOccupation, compterInscrits, IIndicateurs, IOccupation } from '../utilitaires/calculs';
import { aujourdhui } from '../utilitaires/dates';
import styles from '../components/coque/coque.module.scss';

export type PageId = 'tableauDeBord' | 'formations' | 'inscriptions' | 'approbations' | 'communications' | 'historique';

/** Filtres initiaux transmis à une page lors d'une navigation. */
export interface IParametresPage {
  /** Année à afficher dans la liste ouverte ; vide : toutes. */
  annee?: string;
  statut?: StatutDemande;
  recherche?: string;
  formationId?: string;
  modeleId?: ModeleId;
  aVenir?: boolean;
}

/** Communication proposée dans la fiche juste après l'enregistrement d'une formation. */
export interface ISuiteFormation {
  texte: string;
  libelle: string;
  modeleId: ModeleId;
}

/** Panneau latéral ouvert au-dessus de la page. */
export type Panneau =
  | { type: 'formation'; id: string; suite?: ISuiteFormation }
  /** `consultation` : lecture seule, depuis les approbations. */
  | { type: 'inscription'; id: string; depuisFormation?: string; consultation?: boolean }
  | { type: 'formulaire'; id?: string };

/** Approbation ou rejet en attente de confirmation dans la modale. */
export interface IValidation {
  action: 'approuver' | 'rejeter';
  ids: string[];
}

export interface INotification {
  titre: string;
  detail?: string;
  intention?: 'success' | 'warning' | 'error' | 'info';
  action?: { libelle: string; executer: () => void };
}

export interface ITipiContexte {
  etat: IEtatTipi;
  /** Date du jour (ISO). */
  jour: string;
  utilisateur: string;
  /** Photo de l'utilisateur connecté, si elle existe. */
  photo?: string;
  indicateurs: IIndicateurs;
  occupation: (formation: IFormation) => IOccupation;
  trouverFormation: (id: string) => IFormation | undefined;
  trouverCollaborateur: (id: string) => ICollaborateur | undefined;

  page: PageId;
  parametres: IParametresPage;
  /** Change à chaque navigation : permet de réinitialiser les filtres d'une page. */
  cleNavigation: number;
  naviguer: (page: PageId, parametres?: IParametresPage) => void;
  panneau: Panneau | undefined;
  ouvrirPanneau: (panneau: Panneau | undefined) => void;
  validation: IValidation | undefined;
  /** Ouvre la modale de confirmation ; utilisée à l'unité comme en groupe. */
  demanderValidation: (validation: IValidation | undefined) => void;
  notifier: (notification: INotification) => void;

  approuver: (ids: string[]) => operations.IBilanApprobation;
  rejeter: (ids: string[], motif: string) => number;
  creerFormation: (saisie: IFormation) => IFormation;
  modifierFormation: (formation: IFormation) => operations.IBilanModification;
  modifierDemande: (demande: IDemande) => boolean;
  envoyerCommunication: (saisie: Omit<ICommunication, 'id' | 'date' | 'auteur'>) => ICommunication;
}

const Contexte = React.createContext<ITipiContexte | undefined>(undefined);

export const useTipi = (): ITipiContexte => {
  const contexte = React.useContext(Contexte);
  if (!contexte) {
    throw new Error('useTipi doit être utilisé sous FournisseurTipi.');
  }
  return contexte;
};

const indexer = <T extends { id: string }>(liste: T[]): Record<string, T> => {
  const index: Record<string, T> = {};
  liste.forEach(element => { index[element.id] = element; });
  return index;
};

export interface IFournisseurTipiProps {
  depot: IDepotTipi;
  etatInitial: IEtatTipi;
  utilisateur: string;
  photo?: string;
  children: React.ReactNode;
}

export const FournisseurTipi: React.FC<IFournisseurTipiProps> = ({ depot, etatInitial, utilisateur, photo, children }) => {
  const [etat, setEtat] = React.useState(etatInitial);
  const etatCourant = React.useRef(etatInitial);
  const [navigation, setNavigation] = React.useState<{ page: PageId; parametres: IParametresPage; cle: number }>(
    { page: 'tableauDeBord', parametres: {}, cle: 0 });
  const [panneau, setPanneau] = React.useState<Panneau | undefined>(undefined);
  const [validation, setValidation] = React.useState<IValidation | undefined>(undefined);
  const jour = aujourdhui();

  const idToaster = useId('tipi-notifications');
  const { dispatchToast, dismissAllToasts } = useToastController(idToaster);
  const alerteEnregistrement = React.useRef(false);

  const notifier = React.useCallback((n: INotification): void => {
    // Une seule notification à la fois : elles ne s'empilent pas sur le contenu.
    dismissAllToasts();
    dispatchToast(
      <Toast>
        <ToastTitle>{n.titre}</ToastTitle>
        {n.detail && <ToastBody>{n.detail}</ToastBody>}
        {n.action && (
          <ToastFooter><Link as="button" onClick={n.action.executer}>{n.action.libelle}</Link></ToastFooter>
        )}
      </Toast>,
      { intent: n.intention || 'success', timeout: n.action ? 9000 : 5000 }
    );
  }, [dispatchToast, dismissAllToasts]);

  const appliquer = React.useCallback((suivant: IEtatTipi): void => {
    const precedent = etatCourant.current;
    if (suivant === precedent) {
      return;
    }
    etatCourant.current = suivant;
    setEtat(suivant);
    depot.enregistrer(suivant, precedent).catch(() => {
      // La démonstration continue en mémoire ; l'utilisateur n'est averti qu'une fois.
      if (!alerteEnregistrement.current) {
        alerteEnregistrement.current = true;
        notifier({
          titre: 'Modifications non enregistrées',
          detail: 'Le stockage du navigateur est indisponible. Les changements seront perdus au rechargement de la page.',
          intention: 'warning'
        });
      }
    });
  }, [depot, notifier]);

  const naviguer = React.useCallback((page: PageId, parametres: IParametresPage = {}): void => {
    setPanneau(undefined);
    setNavigation(n => ({ page, parametres, cle: n.cle + 1 }));
  }, []);

  const actions = React.useMemo(() => {
    /** Exécute une opération métier sur l'état courant et diffuse le nouvel état. */
    const executer = <T,>(operation: (etat: IEtatTipi, ctx: operations.IContexteAction) => operations.IResultat<T>): T => {
      const { etat: suivant, resultat } = operation(etatCourant.current, { auteur: utilisateur, maintenant: new Date() });
      appliquer(suivant);
      return resultat;
    };
    return {
      approuver: (ids: string[]) => executer((e, ctx) => operations.approuver(e, ids, ctx)),
      rejeter: (ids: string[], motif: string) => executer((e, ctx) => operations.rejeter(e, ids, motif, ctx)),
      creerFormation: (saisie: IFormation) => executer((e, ctx) => operations.creerFormation(e, saisie, ctx)),
      modifierFormation: (formation: IFormation) => executer((e, ctx) => operations.modifierFormation(e, formation, ctx)),
      modifierDemande: (demande: IDemande) => executer((e, ctx) => operations.modifierDemande(e, demande, ctx)),
      envoyerCommunication: (saisie: Omit<ICommunication, 'id' | 'date' | 'auteur'>) =>
        executer((e, ctx) => operations.enregistrerCommunication(e, saisie, ctx))
    };
  }, [appliquer, utilisateur]);

  const donnees = React.useMemo(() => {
    const inscrits = compterInscrits(etat.demandes);
    const formations = indexer(etat.formations);
    const collaborateurs = indexer(etat.collaborateurs);
    return {
      indicateurs: calculerIndicateurs(etat, inscrits, jour),
      occupation: (f: IFormation) => calculerOccupation(f.capacite, inscrits[f.id] || 0),
      trouverFormation: (id: string): IFormation | undefined => formations[id],
      trouverCollaborateur: (id: string): ICollaborateur | undefined => collaborateurs[id]
    };
  }, [etat, jour]);

  const valeur = React.useMemo<ITipiContexte>(() => ({
    etat, jour, utilisateur, photo, ...donnees,
    page: navigation.page, parametres: navigation.parametres, cleNavigation: navigation.cle,
    naviguer, panneau, ouvrirPanneau: setPanneau,
    validation, demanderValidation: setValidation, notifier, ...actions
  }), [etat, jour, utilisateur, photo, donnees, navigation, naviguer, panneau, validation, notifier, actions]);

  return (
    <Contexte.Provider value={valeur}>
      {children}
      {/* En bas à gauche et au premier plan : reste lisible quand le panneau latéral est ouvert. */}
      <Toaster toasterId={idToaster} position="bottom-start" mountNode={{ className: styles.notifications }} />
    </Contexte.Provider>
  );
};
