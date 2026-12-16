import * as React from 'react';
import { Button } from '@fluentui/react-components';
import {
  Add20Regular, Building20Regular, CalendarLtr20Regular, Edit20Regular, Grid20Regular, TableSimple20Regular
} from '@fluentui/react-icons';
import { useTipi } from '../../etat/TipiContexte';
import { STATUTS_FORMATION } from '../../modeles/statuts';
import { IFormation, StatutFormationAffiche } from '../../modeles/types';
import { NiveauOccupation, statutAffiche } from '../../utilitaires/calculs';
import { formaterPeriodeCourte } from '../../utilitaires/dates';
import { correspond, formaterEuros, formaterNombre, pluriel, unique } from '../../utilitaires/format';
import { BadgeFormation } from '../commun/Badge';
import { EtatVide } from '../commun/EtatVide';
import commun from '../commun/commun.module.scss';
import { BarreOutils, enOptions, Segments } from '../commun/Filtres';
import { DeuxLignes } from '../commun/Identite';
import { Jauge } from '../commun/Jauge';
import { MenuCommunication } from '../formations/MenuCommunication';
import { FiltresColonnes } from '../tableau/FiltreColonne';
import { ActionsLigne, IColonne, TableauDonnees } from '../tableau/TableauDonnees';
import { useFiltres } from '../tableau/useFiltres';
import { useLots } from '../tableau/useLots';
import styles from './pages.module.scss';

const OCCUPATIONS: { valeur: NiveauOccupation; libelle: string }[] = [
  { valeur: 'confortable', libelle: 'Places disponibles' },
  { valeur: 'presqueComplete', libelle: 'Presque complètes' },
  { valeur: 'complete', libelle: 'Complètes' }
];

const FICHES_PAR_LOT = 24;

const periode = (f: IFormation): string => formaterPeriodeCourte(f.dateDebut, f.dateFin);

const PageFormations: React.FC = () => {
  const { etat, jour, occupation, parametres, ouvrirPanneau } = useTipi();
  const [recherche, setRecherche] = React.useState(parametres.recherche || '');
  const [etendue, setEtendue] = React.useState(parametres.recherche ? 'toutes' : 'actives');
  const [vue, setVue] = React.useState('tableau');
  const annees = unique(etat.formations.map(f => String(f.annee)));
  // Toutes les années par défaut : l'onglet « En cours et à venir » écarte déjà les sessions passées.
  const [annee, setAnnee] = React.useState('');
  const { retient, filtre, actifs, reinitialiser, signature } = useFiltres();

  const dansEtendue = (f: IFormation, portee: string): boolean => {
    const s = statutAffiche(f, jour);
    return portee === 'toutes' || (portee === 'passees') === (s === 'terminee' || s === 'annulee');
  };

  const filtrees = React.useMemo(() => etat.formations.filter(f =>
    (!recherche.trim() || correspond(recherche, f.intitule, f.theme, f.sousRubrique, f.organisme)) &&
    (!annee || String(f.annee) === annee) && retient('formation', f.intitule) && retient('organisme', f.organisme) &&
    retient('statut', statutAffiche(f, jour)) && retient('remplissage', occupation(f).niveau)
  ), [etat.formations, recherche, annee, retient, occupation, jour]);
  const lignes = filtrees.filter(f => dansEtendue(f, etendue))
    .sort((a, b) => (etendue === 'actives' ? 1 : -1) * a.dateDebut.localeCompare(b.dateDebut));

  const filtresActifs = actifs || !!recherche;
  const effacer = (): void => { setRecherche(''); reinitialiser(); };
  const cleListe = [etendue, recherche, annee, signature].join('|');
  const { limite, sentinelle } = useLots(vue === 'cartes' ? lignes.length : 0, FICHES_PAR_LOT, cleListe);

  const colonnes: IColonne<IFormation>[] = [
    {
      cle: 'intitule', titre: 'Formation', largeur: '29%', pleine: true, tri: f => f.intitule,
      filtre: filtre('formation', 'Formation', 'Toutes les formations', enOptions(unique(etat.formations.map(f => f.intitule)))),
      rendu: f => <DeuxLignes titre={f.intitule} detail={`${f.theme}, ${f.sousRubrique.replace(/^Autre - .*/, 'autre')}`} />
    },
    {
      cle: 'organisme', titre: 'Organisme', tri: f => f.organisme, rendu: f => f.organisme,
      filtre: filtre('organisme', 'Organisme', 'Tous les organismes', enOptions(unique(etat.formations.map(f => f.organisme))))
    },
    {
      cle: 'date', titre: 'Dates', tri: f => f.dateDebut,
      rendu: f => <DeuxLignes leger titre={periode(f)} detail={pluriel(f.dureeHeures, 'heure', 'heures')} />
    },
    { cle: 'cout', titre: 'Coût', droite: true, insecable: true, tri: f => f.coutPrevisionnel, rendu: f => formaterEuros(f.coutPrevisionnel) },
    {
      cle: 'places', titre: 'Inscrits / places', largeur: 195, pleine: true, tri: f => occupation(f).taux, rendu: f => <Jauge occupation={occupation(f)} />,
      filtre: filtre('remplissage', 'Places', 'Toutes les sessions', OCCUPATIONS)
    },
    {
      cle: 'statut', titre: 'Statut', tri: f => STATUTS_FORMATION[statutAffiche(f, jour)].libelle, rendu: f => <BadgeFormation statut={statutAffiche(f, jour)} />,
      filtre: filtre('statut', 'Statut', 'Tous les statuts', (Object.keys(STATUTS_FORMATION) as StatutFormationAffiche[])
        .map(s => ({ valeur: s, libelle: STATUTS_FORMATION[s].libelle })))
    },
    {
      cle: 'actions', titre: '', droite: true,
      rendu: f => (
        <ActionsLigne>
          <MenuCommunication formationId={f.id} compact />
          <Button appearance="subtle" icon={<Edit20Regular />} aria-label={`Modifier ${f.intitule}`} title="Modifier" onClick={() => ouvrirPanneau({ type: 'formulaire', id: f.id })} />
        </ActionsLigne>
      )
    }
  ];

  const vide = (
    <EtatVide
      titre="Aucune formation ne correspond" texte="Modifiez la recherche ou les filtres pour élargir la liste."
      action={annee ? { libelle: 'Chercher dans toutes les années', executer: () => setAnnee('') } : filtresActifs ? { libelle: 'Effacer les filtres', executer: effacer } : undefined}
    />
  );

  return (
    <div className={commun.pageListe}>
      <BarreOutils
        recherche={recherche} onRecherche={setRecherche} invite="Rechercher"
        annee={annee} annees={annees} onAnnee={setAnnee} libelleAnnee="Année de la session"
        onglets={<Segments
          libelle="Sessions à afficher" valeur={etendue} onChange={setEtendue}
          options={[
            { valeur: 'actives', libelle: 'En cours et à venir', nombre: filtrees.filter(f => dansEtendue(f, 'actives')).length },
            { valeur: 'passees', libelle: 'Passées', nombre: filtrees.filter(f => dansEtendue(f, 'passees')).length },
            { valeur: 'toutes', libelle: 'Toutes', nombre: filtrees.length }
          ]}
        />}
      >
        <Segments
          libelle="Présentation" valeur={vue} onChange={setVue}
          options={[
            { valeur: 'tableau', libelle: 'Tableau', icone: <TableSimple20Regular />, iconeSeule: true },
            { valeur: 'cartes', libelle: 'Cartes', icone: <Grid20Regular />, iconeSeule: true }
          ]}
        />
        <Button appearance="primary" icon={<Add20Regular />} style={{ whiteSpace: 'nowrap' }} onClick={() => ouvrirPanneau({ type: 'formulaire' })}>Créer une formation</Button>
      </BarreOutils>

      {vue === 'tableau' ? (
        <TableauDonnees
          key={etendue} cleDefilement={cleListe} libelle="Catalogue des formations" colonnes={colonnes} lignes={lignes} cleLigne={f => f.id} vide={vide}
          triInitial={{ cle: 'date', decroissant: etendue !== 'actives' }} onLigne={f => ouvrirPanneau({ type: 'formation', id: f.id })}
        />
      ) : (
        <>
          <FiltresColonnes colonnes={colonnes} />
          <div className={styles.zoneCartes} key={cleListe}>
            {lignes.length === 0 && vide}
          <div className={styles.catalogue}>
            {lignes.slice(0, limite).map(f => (
              <article key={f.id} className={styles.fiche}>
                <button type="button" className={styles.ficheCorps} onClick={() => ouvrirPanneau({ type: 'formation', id: f.id })}>
                  <span><BadgeFormation statut={statutAffiche(f, jour)} /></span>
                  <DeuxLignes titre={<h3>{f.intitule}</h3>} detail={f.theme} />
                  <span className={styles.ficheMeta}>
                    <span><CalendarLtr20Regular />{periode(f)}, {formaterNombre(f.dureeHeures)} h</span>
                    <span><Building20Regular />{f.organisme}</span>
                  </span>
                  <Jauge occupation={occupation(f)} />
                </button>
                <div className={styles.fichePied}>
                  {formaterEuros(f.coutPrevisionnel)}
                  <span>
                    <MenuCommunication formationId={f.id} compact />
                    <Button appearance="subtle" icon={<Edit20Regular />} aria-label={`Modifier ${f.intitule}`} title="Modifier" onClick={() => ouvrirPanneau({ type: 'formulaire', id: f.id })} />
                  </span>
                </div>
              </article>
            ))}
          </div>
            {limite < lignes.length && <div ref={sentinelle} className={styles.sentinelle} />}
          </div>
        </>
      )}
    </div>
  );
};

export default PageFormations;
