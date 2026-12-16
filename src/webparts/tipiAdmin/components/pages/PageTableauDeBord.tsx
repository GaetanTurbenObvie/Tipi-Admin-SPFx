import * as React from 'react';
import { Button } from '@fluentui/react-components';
import {
  ClipboardTaskListLtr20Regular, HatGraduation20Regular, PersonAvailable20Regular, PersonClock20Regular, Seat20Regular,
  PeopleCommunity20Regular
} from '@fluentui/react-icons';
import { SEUILS_OCCUPATION } from '../../config/regles';
import { useTipi } from '../../etat/TipiContexte';
import { classerFormations, demandesParMois, estAVenir, repartirParStatut } from '../../utilitaires/calculs';
import { anneeDe, formaterDate, moisDe, MOIS_COURTS, versDate } from '../../utilitaires/dates';
import { formaterTaux, pluriel, unique } from '../../utilitaires/format';
import { BadgeDemande } from '../commun/Badge';
import { Carte } from '../commun/Carte';
import { CarteKpi } from '../commun/CarteKpi';
import { EtatVide } from '../commun/EtatVide';
import { enOptions, ListeChoix, Segments } from '../commun/Filtres';
import { Avatar } from '../commun/Identite';
import { Jauge } from '../commun/Jauge';
import { ClassementFormations } from '../graphiques/ClassementFormations';
import { CourbeMensuelle, DonneesMensuelles } from '../graphiques/CourbeMensuelle';
import { JaugesStatuts } from '../graphiques/JaugesStatuts';
import styles from './pages.module.scss';

const LIGNES = 5;

const PageTableauDeBord: React.FC = () => {
  const {
    etat, jour, indicateurs: kpi, occupation, naviguer, ouvrirPanneau, trouverFormation, trouverCollaborateur
  } = useTipi();

  const annees = unique(etat.demandes.map(d => String(anneeDe(d.dateDemande))));
  const [annee, setAnnee] = React.useState(String(anneeDe(jour)));
  const [anneeStatut, setAnneeStatut] = React.useState(String(anneeDe(jour)));
  const [vue, setVue] = React.useState('courbe');

  const evolution = {
    annee: Number(annee),
    valeurs: demandesParMois(etat.demandes, Number(annee)),
    precedentes: demandesParMois(etat.demandes, Number(annee) - 1),
    dernierMois: Number(annee) === anneeDe(jour) ? moisDe(jour) : 11
  };

  const aVenir = etat.formations.filter(f => estAVenir(f, jour)).sort((a, b) => a.dateDebut.localeCompare(b.dateDebut));
  const presqueCompletes = aVenir
    .filter(f => occupation(f).niveau !== 'confortable')
    .sort((a, b) => occupation(b).taux - occupation(a).taux || a.dateDebut.localeCompare(b.dateDebut));
  const dernieres = etat.demandes.slice().sort((a, b) => b.dateDemande.localeCompare(a.dateDemande)).slice(0, LIGNES);

  return (
    <div className={styles.page}>
      <section className={styles.kpis} aria-label="Indicateurs">
        <CarteKpi
          libelle="Formations" valeur={kpi.formations} tonalite="bleu" icone={<HatGraduation20Regular />}
          detail={`dont ${kpi.formationsAVenir} à venir`} onClick={() => naviguer('formations')}
        />
        <CarteKpi
          libelle="Demandes" valeur={kpi.demandes} tonalite="taupe" icone={<ClipboardTaskListLtr20Regular />}
          detail={`dont ${kpi.demandesAnnee} en ${anneeDe(jour)}`} onClick={() => naviguer('inscriptions', { annee: '' })}
        />
        <CarteKpi
          libelle="En attente manager" valeur={kpi.attenteManager} tonalite="orange" icone={<PersonClock20Regular />}
          detail="Première validation" onClick={() => naviguer('approbations', { statut: 'enAttenteManager' })}
        />
        <CarteKpi
          libelle="En attente RH" valeur={kpi.attenteRH} tonalite="bleu" icone={<PeopleCommunity20Regular />}
          detail="Validation finale" onClick={() => naviguer('approbations', { statut: 'enAttenteRH' })}
        />
        <CarteKpi
          libelle="Inscrits confirmés" valeur={kpi.confirmees} tonalite="vert" icone={<PersonAvailable20Regular />}
          detail={`hors ${pluriel(kpi.desistements, 'désistement', 'désistements')}`} onClick={() => naviguer('inscriptions', { statut: 'approuvee', annee: '' })}
        />
        <CarteKpi
          libelle="Places disponibles" valeur={kpi.placesDisponibles} tonalite="vert" icone={<Seat20Regular />}
          detail={`sur ${pluriel(kpi.sessionsOuvertes, 'session', 'sessions')}`} onClick={() => naviguer('formations', { aVenir: true })}
        />
      </section>

      <div className={styles.duo}>
        <Carte
          titre="Demandes déposées par mois"
          actions={
            <>
              <Segments libelle="Présentation" valeur={vue} onChange={setVue} options={[{ valeur: 'courbe', libelle: 'Courbe' }, { valeur: 'donnees', libelle: 'Données' }]} />
              <ListeChoix libelle="Année du graphique" valeur={annee} options={enOptions(annees)} onChange={setAnnee} largeur={96} />
            </>
          }
        >
          {vue === 'courbe' ? <CourbeMensuelle {...evolution} /> : <DonneesMensuelles {...evolution} />}
        </Carte>
        <Carte
          titre="Demandes par statut"
          actions={<ListeChoix libelle="Année des statuts" valeur={anneeStatut} options={enOptions(annees)} onChange={setAnneeStatut} largeur={96} />}
        >
          <JaugesStatuts
            donnees={repartirParStatut(etat.demandes.filter(d => String(anneeDe(d.dateDemande)) === anneeStatut))}
            onStatut={statut => statut === 'enAttenteManager' || statut === 'enAttenteRH'
              ? naviguer('approbations', { statut }) : naviguer('inscriptions', { statut, annee: anneeStatut })}
          />
        </Carte>
      </div>

      <div className={`${styles.duo} ${styles.duoEgal}`}>
        <Carte titre="Formations les plus demandées" sousTitre="Nombre de demandes, toutes sessions confondues">
          <ClassementFormations donnees={classerFormations(etat, 6)} onFormation={recherche => naviguer('formations', { recherche })} />
        </Carte>
        <Carte titre="Sessions complètes ou presque" sousTitre={`À venir, remplies à ${formaterTaux(SEUILS_OCCUPATION.presqueComplete)} ou plus`}>
          {presqueCompletes.length === 0 ? <EtatVide titre="Aucune session proche de sa capacité" /> : (
            <ul className={styles.liste}>
              {presqueCompletes.slice(0, 6).map(f => (
                <li key={f.id}>
                  <button type="button" className={styles.element} onClick={() => ouvrirPanneau({ type: 'formation', id: f.id })} title={f.intitule}>
                    <span className={styles.elementTexte}>
                      <span className={styles.elementTitre}>{f.intitule}</span>
                      <span className={styles.elementDetail}>{formaterDate(f.dateDebut)}, {f.organisme}</span>
                    </span>
                    <span className={styles.elementJauge}><Jauge occupation={occupation(f)} /></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Carte>
      </div>

      <div className={`${styles.duo} ${styles.duoEgal}`}>
        <Carte titre="Prochaines formations" actions={<Button appearance="subtle" size="small" onClick={() => naviguer('formations', { aVenir: true })}>Tout voir</Button>}>
          {aVenir.length === 0 ? <EtatVide titre="Aucune session à venir" /> : (
            <ul className={styles.liste}>
              {aVenir.slice(0, LIGNES).map(f => (
                <li key={f.id}>
                  <button type="button" className={styles.element} onClick={() => ouvrirPanneau({ type: 'formation', id: f.id })} title={f.intitule}>
                    <span className={styles.date}><strong>{versDate(f.dateDebut).getDate()}</strong>{MOIS_COURTS[moisDe(f.dateDebut)]}</span>
                    <span className={styles.elementTexte}>
                      <span className={styles.elementTitre}>{f.intitule}</span>
                      <span className={styles.elementDetail}>{f.organisme}, {pluriel(occupation(f).inscrits, 'inscrit', 'inscrits')}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Carte>
        <Carte titre="Dernières demandes" actions={<Button appearance="subtle" size="small" onClick={() => naviguer('inscriptions')}>Tout voir</Button>}>
          <ul className={styles.liste}>
            {dernieres.map(d => {
              const formation = trouverFormation(d.formationId);
              const collaborateur = trouverCollaborateur(d.collaborateurId);
              return formation && collaborateur && (
                <li key={d.id}>
                  <button type="button" className={styles.element} onClick={() => ouvrirPanneau({ type: 'inscription', id: d.id })}>
                    <Avatar nom={collaborateur.nom} />
                    <span className={styles.elementTexte}>
                      <span className={styles.elementTitre}>{collaborateur.nom}</span>
                      <span className={styles.elementDetail}>{formation.intitule}</span>
                    </span>
                    <BadgeDemande demande={d} />
                  </button>
                </li>
              );
            })}
          </ul>
        </Carte>
      </div>
    </div>
  );
};

export default PageTableauDeBord;
