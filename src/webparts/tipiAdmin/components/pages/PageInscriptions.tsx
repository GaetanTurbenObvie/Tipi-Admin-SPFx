import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { Eye20Regular } from '@fluentui/react-icons';
import { useTipi } from '../../etat/TipiContexte';
import { ORDRE_STATUTS_DEMANDE, STATUTS_DEMANDE } from '../../modeles/statuts';
import { ICollaborateur, IDemande, IFormation } from '../../modeles/types';
import { anneeDe, formaterDate } from '../../utilitaires/dates';
import { correspond, unique } from '../../utilitaires/format';
import { BadgeDemande } from '../commun/Badge';
import { EtatVide } from '../commun/EtatVide';
import commun from '../commun/commun.module.scss';
import { BarreOutils, enOptions, IOption, Segments } from '../commun/Filtres';
import { DeuxLignes } from '../commun/Identite';
import { ActionsLigne, IColonne, TableauDonnees } from '../tableau/TableauDonnees';
import { useFiltres } from '../tableau/useFiltres';

interface ILigne {
  demande: IDemande;
  formation: IFormation;
  collaborateur: ICollaborateur;
}

const PageInscriptions: React.FC = () => {
  const { etat, jour, parametres, trouverFormation, trouverCollaborateur, ouvrirPanneau } = useTipi();
  const [recherche, setRecherche] = React.useState(parametres.recherche || '');
  const [statut, setStatut] = React.useState<string>(parametres.statut || '');
  // L'année en cours par défaut ; une recherche venue de l'en-tête porte sur toutes les années.
  const [annee, setAnnee] = React.useState(
    parametres.annee !== undefined ? parametres.annee : parametres.recherche ? '' : String(anneeDe(jour)));

  const toutes = React.useMemo(() => {
    const lignes: ILigne[] = [];
    etat.demandes.forEach(demande => {
      const formation = trouverFormation(demande.formationId);
      const collaborateur = trouverCollaborateur(demande.collaborateurId);
      if (formation && collaborateur) {
        lignes.push({ demande, formation, collaborateur });
      }
    });
    return lignes;
  }, [etat.demandes, trouverFormation, trouverCollaborateur]);

  const valeurs = (lire: (l: ILigne) => string): IOption[] => enOptions(unique(toutes.map(lire)));
  const annees = unique(toutes.map(l => String(anneeDe(l.demande.dateDemande))).concat(String(anneeDe(jour))));
  const { retient, filtre, actifs, reinitialiser, signature } = useFiltres();

  const filtrees = React.useMemo(() => toutes.filter(({ demande: d, formation: f, collaborateur: c }) =>
    (!recherche.trim() || correspond(recherche, c.nom, f.intitule, f.organisme, d.numeroSap)) &&
    (!annee || String(anneeDe(d.dateDemande)) === annee) && retient('formation', f.intitule) && retient('manager', d.manager)
  ), [toutes, recherche, annee, retient]);
  const lignes = React.useMemo(() => filtrees.filter(l => !statut || l.demande.statut === statut), [filtrees, statut]);

  const filtresActifs = actifs || !!recherche;
  const effacer = (): void => { setRecherche(''); setStatut(''); reinitialiser(); };

  const colonnes: IColonne<ILigne>[] = [
    {
      cle: 'collaborateur', titre: 'Collaborateur', insecable: true, pleine: true, tri: l => l.collaborateur.nom,
      rendu: l => <DeuxLignes titre={l.collaborateur.nom} detail={l.collaborateur.direction} />
    },
    {
      cle: 'formation', titre: 'Formation', largeur: '30%', tri: l => l.formation.intitule,
      filtre: filtre('formation', 'Formation', 'Toutes les formations', valeurs(l => l.formation.intitule)),
      rendu: l => <DeuxLignes leger titre={l.formation.intitule} detail={l.formation.organisme} />
    },
    { cle: 'demande', titre: 'Demandée le', insecable: true, tri: l => l.demande.dateDemande, rendu: l => formaterDate(l.demande.dateDemande) },
    { cle: 'date', titre: 'Session le', insecable: true, tri: l => l.formation.dateDebut, rendu: l => formaterDate(l.formation.dateDebut) },
    { cle: 'statut', titre: 'Statut', tri: l => ORDRE_STATUTS_DEMANDE.indexOf(l.demande.statut), rendu: l => <BadgeDemande demande={l.demande} /> },
    {
      cle: 'manager', titre: 'Manager', insecable: true, tri: l => l.demande.manager, rendu: l => l.demande.manager,
      filtre: filtre('manager', 'Manager', 'Tous les managers', valeurs(l => l.demande.manager))
    },
    {
      cle: 'actions', titre: '', droite: true,
      rendu: l => (
        <ActionsLigne>
          <Button
            appearance="subtle" icon={<Eye20Regular />} title="Consulter" aria-label={`Consulter l’inscription de ${l.collaborateur.nom}`}
            onClick={() => ouvrirPanneau({ type: 'inscription', id: l.demande.id })}
          />
        </ActionsLigne>
      )
    }
  ];

  return (
    <div className={commun.pageListe}>
      <BarreOutils
        recherche={recherche} onRecherche={setRecherche} invite="Rechercher"
        annee={annee} annees={annees} onAnnee={setAnnee} libelleAnnee="Année de la demande"
        onglets={<Segments
          libelle="Statut des inscriptions" valeur={statut} onChange={setStatut}
          options={[{ valeur: '', libelle: 'Toutes', nombre: filtrees.length }].concat(ORDRE_STATUTS_DEMANDE.map(s => ({
            valeur: s, libelle: STATUTS_DEMANDE[s].libelle, nombre: filtrees.filter(l => l.demande.statut === s).length
          })))}
        />}
      />
      <TableauDonnees
        cleDefilement={[statut, recherche, annee, signature].join('|')}
        libelle="Inscriptions" colonnes={colonnes} lignes={lignes} cleLigne={l => l.demande.id}
        triInitial={{ cle: 'demande', decroissant: true }} onLigne={l => ouvrirPanneau({ type: 'inscription', id: l.demande.id })}
        vide={
          <EtatVide
            titre="Aucune inscription ne correspond" texte="Modifiez la recherche ou les filtres pour élargir la liste."
            action={annee ? { libelle: 'Chercher dans toutes les années', executer: () => setAnnee('') } : filtresActifs ? { libelle: 'Effacer les filtres', executer: effacer } : undefined}
          />
        }
      />
    </div>
  );
};

export default PageInscriptions;
