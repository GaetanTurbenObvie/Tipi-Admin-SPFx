import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { Checkmark20Regular, Dismiss20Regular, Eye20Regular } from '@fluentui/react-icons';
import { useTipi } from '../../etat/TipiContexte';
import { STATUTS_DEMANDE } from '../../modeles/statuts';
import { ICollaborateur, IDemande, IFormation } from '../../modeles/types';
import { estEnAttente } from '../../utilitaires/calculs';
import { formaterDate } from '../../utilitaires/dates';
import { correspond, pluriel, unique } from '../../utilitaires/format';
import { BadgeDemande } from '../commun/Badge';
import { EtapesValidation } from '../commun/EtapesValidation';
import { EtatVide } from '../commun/EtatVide';
import { BarreOutils, enOptions, IOption, Segments } from '../commun/Filtres';
import commun from '../commun/commun.module.scss';
import { DeuxLignes } from '../commun/Identite';
import { ActionsLigne, IColonne, TableauDonnees } from '../tableau/TableauDonnees';
import { useFiltres } from '../tableau/useFiltres';
import styles from '../approbations/approbations.module.scss';

interface ILigne {
  demande: IDemande;
  formation: IFormation;
  collaborateur: ICollaborateur;
  restantes: number;
}

const PageApprobations: React.FC = () => {
  const {
    etat, parametres, trouverFormation, trouverCollaborateur, occupation, ouvrirPanneau, demanderValidation, naviguer
  } = useTipi();
  const [statut, setStatut] = React.useState<string>(parametres.statut || '');
  const [recherche, setRecherche] = React.useState('');
  const [selection, setSelection] = React.useState<string[]>([]);

  const enAttente = React.useMemo(() => {
    const lignes: ILigne[] = [];
    etat.demandes.filter(estEnAttente).forEach(demande => {
      const formation = trouverFormation(demande.formationId);
      const collaborateur = trouverCollaborateur(demande.collaborateurId);
      if (formation && collaborateur) {
        lignes.push({ demande, formation, collaborateur, restantes: occupation(formation).restantes });
      }
    });
    return lignes;
  }, [etat.demandes, trouverFormation, trouverCollaborateur, occupation]);

  /** Valeurs réellement présentes parmi les demandes en attente. */
  const valeurs = (lire: (l: ILigne) => string): IOption[] => enOptions(unique(enAttente.map(lire)));
  const { retient, filtre, reinitialiser, signature } = useFiltres();

  const filtrees = React.useMemo(() => enAttente.filter(({ demande: d, formation: f, collaborateur: c }) =>
    (!recherche.trim() || correspond(recherche, c.nom)) &&
    retient('formation', f.intitule) && retient('manager', d.manager)
  ), [enAttente, recherche, retient]);
  const lignes = React.useMemo(() => filtrees.filter(l => !statut || l.demande.statut === statut), [filtrees, statut]);

  // Une demande masquée par un filtre ou déjà traitée ne reste jamais sélectionnée.
  const idsFiltres = lignes.map(l => l.demande.id);
  const selectionnees = selection.filter(id => idsFiltres.indexOf(id) !== -1);
  const manager = lignes.filter(l => selectionnees.indexOf(l.demande.id) !== -1 && l.demande.statut === 'enAttenteManager').length;
  const rh = selectionnees.length - manager;
  const aucune = selectionnees.length === 0;

  const effacer = (): void => { setRecherche(''); setStatut(''); reinitialiser(); };
  const nombreStatut = (s: string): number => filtrees.filter(l => l.demande.statut === s).length;

  const colonnes: IColonne<ILigne>[] = [
    {
      cle: 'collaborateur', titre: 'Collaborateur', tri: l => l.collaborateur.nom, insecable: true, pleine: true,
      rendu: l => <DeuxLignes titre={l.collaborateur.nom} detail={l.collaborateur.direction} />
    },
    {
      cle: 'formation', titre: 'Formation demandée', largeur: '25%', tri: l => l.formation.intitule,
      filtre: filtre('formation', 'Formation', 'Toutes les formations', valeurs(l => l.formation.intitule)),
      rendu: l => <DeuxLignes leger titre={l.formation.intitule} detail={l.restantes === 0 ? 'Session complète' : pluriel(l.restantes, 'place restante', 'places restantes')} />
    },
    { cle: 'demande', titre: 'Demandée le', insecable: true, tri: l => l.demande.dateDemande, rendu: l => formaterDate(l.demande.dateDemande) },
    { cle: 'session', titre: 'Session le', insecable: true, tri: l => l.formation.dateDebut, rendu: l => formaterDate(l.formation.dateDebut) },
    {
      cle: 'manager', titre: 'Manager', insecable: true, tri: l => l.demande.manager, rendu: l => l.demande.manager,
      filtre: filtre('manager', 'Manager', 'Tous les managers', valeurs(l => l.demande.manager))
    },
    { cle: 'niveau', titre: 'Validation', rendu: l => <EtapesValidation demande={l.demande} /> },
    { cle: 'statut', titre: 'Statut', secondaire: true, tri: l => l.demande.statut, rendu: l => <BadgeDemande demande={l.demande} /> },
    {
      cle: 'actions', titre: '', droite: true,
      rendu: l => (
        <ActionsLigne>
          <Button appearance="subtle" icon={<Eye20Regular />} title="Consulter" aria-label={`Consulter la demande de ${l.collaborateur.nom}`} onClick={() => ouvrirPanneau({ type: 'inscription', id: l.demande.id, consultation: true })} />
        </ActionsLigne>
      )
    }
  ];

  const niveaux = [
    manager ? `${manager} au niveau manager` : '',
    rh ? `${rh} au niveau RH` : ''
  ].filter(Boolean).join(', ');

  return (
    <div className={commun.pageListe}>
      <BarreOutils
        recherche={recherche} onRecherche={setRecherche} invite="Rechercher un collaborateur"
        onglets={<Segments
          libelle="Statut des demandes" valeur={statut} onChange={setStatut}
          options={[
            { valeur: '', libelle: 'Toutes', nombre: filtrees.length },
            { valeur: 'enAttenteManager', libelle: STATUTS_DEMANDE.enAttenteManager.libelle, nombre: nombreStatut('enAttenteManager') },
            { valeur: 'enAttenteRH', libelle: STATUTS_DEMANDE.enAttenteRH.libelle, nombre: nombreStatut('enAttenteRH') }
          ]}
        />}
      />

      {lignes.length > 0 && (
        <div className={`${styles.barre} ${aucune ? '' : styles.barreActive}`} role="region" aria-label="Actions groupées">
          <div className={styles.barreTexte}>
            <strong role="status">
              {aucune ? 'Cochez les demandes à traiter' : pluriel(selectionnees.length, 'demande sélectionnée', 'demandes sélectionnées')}
            </strong>
            {!aucune && <span className={styles.barreDetail}>{niveaux}</span>}
          </div>
          <div className={styles.barreActions}>
            <Button size="small" className={styles.boutonContour} disabled={aucune} icon={<Dismiss20Regular />} onClick={() => demanderValidation({ action: 'rejeter', ids: selectionnees })}>Rejeter</Button>
            <Button size="small" className={styles.boutonClair} disabled={aucune} icon={<Checkmark20Regular />} onClick={() => demanderValidation({ action: 'approuver', ids: selectionnees })}>Approuver</Button>
          </div>
        </div>
      )}

      <TableauDonnees
        cleDefilement={[statut, recherche, signature].join('|')}
        libelle="Demandes en attente de validation" colonnes={colonnes} lignes={lignes} cleLigne={l => l.demande.id}
        triInitial={{ cle: 'demande', decroissant: false }} onLigne={l => ouvrirPanneau({ type: 'inscription', id: l.demande.id, consultation: true })}
        selection={{ ids: selectionnees, onChange: setSelection, libelleLigne: l => `Sélectionner la demande de ${l.collaborateur.nom} pour ${l.formation.intitule}` }}
        vide={enAttente.length === 0
          ? <EtatVide titre="Toutes les demandes sont traitées" texte="Les nouvelles demandes des collaborateurs apparaîtront ici." action={{ libelle: 'Voir les inscriptions', executer: () => naviguer('inscriptions') }} />
          : <EtatVide titre="Aucune demande ne correspond" texte="Modifiez la recherche ou les filtres pour élargir la liste." action={{ libelle: 'Effacer les filtres', executer: effacer }} />}
      />
    </div>
  );
};

export default PageApprobations;
