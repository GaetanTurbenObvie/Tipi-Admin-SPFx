import * as React from 'react';
import {
  Add20Regular, Checkmark20Regular, Dismiss20Regular, DocumentAdd20Regular, Edit20Regular, Mail20Regular
} from '@fluentui/react-icons';
import { useTipi } from '../../etat/TipiContexte';
import { TYPES_ACTION } from '../../modeles/statuts';
import { IEntreeHistorique, TypeAction } from '../../modeles/types';
import { anneeDe, formaterDateHeure, versDate } from '../../utilitaires/dates';
import { correspond, unique } from '../../utilitaires/format';
import { EtatVide } from '../commun/EtatVide';
import { BarreOutils, enOptions, Segments } from '../commun/Filtres';
import commun from '../commun/commun.module.scss';
import { DeuxLignes } from '../commun/Identite';
import { ModaleCommunication } from '../communications/ModaleCommunication';
import { IColonne, TableauDonnees } from '../tableau/TableauDonnees';
import { useFiltres } from '../tableau/useFiltres';
import styles from './pages.module.scss';

const ICONES: Record<TypeAction, React.ReactElement> = {
  demande: <DocumentAdd20Regular />, approbation: <Checkmark20Regular />, rejet: <Dismiss20Regular />,
  creation: <Add20Regular />, modification: <Edit20Regular />, communication: <Mail20Regular />
};

const PageHistorique: React.FC = () => {
  const { etat, jour, trouverFormation, trouverCollaborateur, ouvrirPanneau } = useTipi();
  const [origine, setOrigine] = React.useState('toutes');
  const [recherche, setRecherche] = React.useState('');
  const [annee, setAnnee] = React.useState(String(anneeDe(jour)));
  const annees = unique(etat.historique.map(h => String(anneeDe(h.date))).concat(String(anneeDe(jour))));
  const { retient, filtre, actifs, reinitialiser, signature } = useFiltres();
  const [communicationId, setCommunicationId] = React.useState<string | undefined>(undefined);

  const nomFormation = React.useCallback((h: IEntreeHistorique): string => {
    const f = h.formationId ? trouverFormation(h.formationId) : undefined;
    return f ? f.intitule : '';
  }, [trouverFormation]);
  const nomCollaborateur = React.useCallback((h: IEntreeHistorique): string => {
    const c = h.collaborateurId ? trouverCollaborateur(h.collaborateurId) : undefined;
    return c ? c.nom : '';
  }, [trouverCollaborateur]);

  const filtrees = React.useMemo(() => etat.historique.filter(h =>
    retient('type', h.type) && retient('formation', nomFormation(h)) && retient('statut', h.statut) && (!annee || String(anneeDe(h.date)) === annee) &&
    (!recherche.trim() || correspond(recherche, nomFormation(h), nomCollaborateur(h), h.description, h.auteur))
  ), [etat.historique, annee, retient, recherche, nomFormation, nomCollaborateur]);
  const lignes = React.useMemo(() => filtrees.filter(h => origine === 'toutes' || h.session), [filtrees, origine]);

  const filtresActifs = actifs || !!recherche;
  const effacer = (): void => { setRecherche(''); reinitialiser(); };

  const ouvrir = (h: IEntreeHistorique): void => {
    if (h.communicationId) {
      setCommunicationId(h.communicationId);
    } else if (h.demandeId) {
      ouvrirPanneau({ type: 'inscription', id: h.demandeId });
    } else if (h.formationId) {
      ouvrirPanneau({ type: 'formation', id: h.formationId });
    }
  };

  const colonnes: IColonne<IEntreeHistorique>[] = [
    {
      cle: 'type', titre: 'Action', tri: h => TYPES_ACTION[h.type].libelle, pleine: true,
      filtre: filtre('type', 'Action', 'Toutes les actions', (Object.keys(TYPES_ACTION) as TypeAction[])
        .map(t => ({ valeur: t, libelle: TYPES_ACTION[t].libelle }))),
      rendu: h => (
        <span className={styles.typeAction}>
          <span className={`${styles.iconeAction} ${commun[TYPES_ACTION[h.type].tonalite]}`} aria-hidden="true">{ICONES[h.type]}</span>
          {TYPES_ACTION[h.type].libelle}
        </span>
      )
    },
    {
      // Tri sur l'instant réel : les dates de démonstration et les dates initiales n'ont pas le même format.
      cle: 'date', titre: 'Date', insecable: true, tri: h => versDate(h.date).getTime(),
      rendu: h => <>{formaterDateHeure(h.date)}{h.session && <div><span className={styles.session}>Démonstration</span></div>}</>
    },
    {
      cle: 'formation', titre: 'Formation', largeur: '22%', tri: nomFormation, rendu: h => nomFormation(h) || '–',
      filtre: filtre('formation', 'Formation', 'Toutes les formations', enOptions(unique(etat.historique.map(nomFormation)).filter(Boolean)))
    },
    { cle: 'collaborateur', titre: 'Collaborateur', tri: nomCollaborateur, rendu: h => nomCollaborateur(h) || '–' },
    { cle: 'description', titre: 'Description', largeur: '28%', rendu: h => <DeuxLignes leger titre={h.description} detail={`Par ${h.auteur}`} /> },
    {
      cle: 'statut', titre: 'Statut', tri: h => h.statut, rendu: h => h.statut,
      filtre: filtre('statut', 'Statut', 'Tous les statuts', enOptions(unique(etat.historique.map(h => h.statut)).filter(Boolean)))
    }
  ];

  return (
    <div className={commun.pageListe}>
      <BarreOutils
        recherche={recherche} onRecherche={setRecherche} invite="Rechercher dans l’historique"
        annee={annee} annees={annees} onAnnee={setAnnee} libelleAnnee="Année de l’action"
        onglets={<Segments
          libelle="Origine des actions" valeur={origine} onChange={setOrigine}
          options={[
            { valeur: 'toutes', libelle: 'Toutes les actions', nombre: filtrees.length },
            { valeur: 'session', libelle: 'Pendant la démonstration', nombre: filtrees.filter(h => h.session).length }
          ]}
        />}
      />
      <TableauDonnees
        key={origine} libelle="Historique des actions" colonnes={colonnes} lignes={lignes} cleLigne={h => h.id}
        triInitial={{ cle: 'date', decroissant: true }} onLigne={ouvrir} cleDefilement={[recherche, annee, signature].join('|')}
        vide={origine === 'session' && !filtresActifs
          ? <EtatVide titre="Aucune action pour l’instant" texte="Approuvez une demande, créez une formation ou simulez un envoi : l’action apparaîtra ici." />
          : <EtatVide titre="Aucune action ne correspond" texte="Modifiez la recherche ou les filtres pour élargir la liste." action={annee ? { libelle: 'Chercher dans toutes les années', executer: () => setAnnee('') } : { libelle: 'Effacer les filtres', executer: () => { effacer(); setOrigine('toutes'); } }} />}
      />
      <ModaleCommunication id={communicationId} fermer={() => setCommunicationId(undefined)} />
    </div>
  );
};

export default PageHistorique;
