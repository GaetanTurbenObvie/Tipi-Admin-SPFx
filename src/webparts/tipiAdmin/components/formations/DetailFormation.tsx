import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { Edit20Regular } from '@fluentui/react-icons';
import { ISuiteFormation, useTipi } from '../../etat/TipiContexte';
import { IDemande } from '../../modeles/types';
import { estEnAttente, estInscriptionConfirmee, statutAffiche } from '../../utilitaires/calculs';
import { formaterDate, formaterPeriode } from '../../utilitaires/dates';
import { formaterEuros, pluriel } from '../../utilitaires/format';
import { BadgeDemande, BadgeFormation } from '../commun/Badge';
import { EtatVide } from '../commun/EtatVide';
import { Segments } from '../commun/Filtres';
import { Identite } from '../commun/Identite';
import { JaugeDetaillee } from '../commun/Jauge';
import { EntetePanneau, Informations } from '../panneaux/ElementsPanneau';
import styles from '../panneaux/panneau.module.scss';
import { EditionPlaces } from './EditionPlaces';
import { MenuCommunication } from './MenuCommunication';

/** Fiche d'une formation : places, organisation, coûts et participants. */
const DetailFormation: React.FC<{ id: string; suite?: ISuiteFormation }> = ({ id, suite }) => {
  const { etat, jour, trouverFormation, trouverCollaborateur, occupation, ouvrirPanneau, naviguer } = useTipi();
  const [liste, setListe] = React.useState('inscrits');
  const formation = trouverFormation(id);
  if (!formation) {
    return <><EntetePanneau titre="Formation introuvable" /><EtatVide titre="Cette formation n’existe plus." /></>;
  }

  const demandes = etat.demandes.filter(d => d.formationId === id);
  const groupes: Record<string, IDemande[]> = {
    inscrits: demandes.filter(estInscriptionConfirmee),
    attente: demandes.filter(estEnAttente),
    autres: demandes.filter(d => !estInscriptionConfirmee(d) && !estEnAttente(d))
  };
  const places = occupation(formation);
  const attente = groupes.attente.length;
  const personnes = groupes[liste]
    .map(demande => {
      const collaborateur = trouverCollaborateur(demande.collaborateurId);
      return { demande, nom: collaborateur ? collaborateur.nom : 'Collaborateur inconnu' };
    })
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));

  return (
    <>
      <EntetePanneau titre={formation.intitule}>
        <BadgeFormation statut={statutAffiche(formation, jour)} />
        <span>{formation.theme}, {formation.sousRubrique}</span>
      </EntetePanneau>
      <div className={styles.corps}>
        {suite && (
          <div className={`${styles.section} ${styles.suite}`}>
            <span>{suite.texte}</span>
            <Button appearance="primary" size="small" onClick={() => naviguer('communications', { formationId: id, modeleId: suite.modeleId })}>
              {suite.libelle}
            </Button>
          </div>
        )}
        <div className={`${styles.section} ${styles.encadre}`}>
          <JaugeDetaillee occupation={places} />
          {attente > 0 && (
            <p className={styles.note}>
              {pluriel(attente, 'demande est encore en attente et n’occupe', 'demandes sont encore en attente et n’occupent')} pas de place.
            </p>
          )}
          <EditionPlaces formation={formation} inscrits={places.inscrits} />
        </div>

        <section className={styles.section}>
          <h3 className={styles.sectionTitre}>Organisation</h3>
          <Informations lignes={[
            ['Dates', formaterPeriode(formation.dateDebut, formation.dateFin)],
            ['Horaires', formation.horaires || 'À confirmer'],
            ['Durée', pluriel(formation.dureeHeures, 'heure', 'heures')],
            ['Période', `${formation.trimestre} ${formation.annee}`],
            ['Organisme', formation.organisme],
            ['Lieu', formation.lieu || 'À confirmer']
          ]} />
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitre}>Description</h3>
          <p className={styles.texte}>{formation.description || 'Aucune description.'}</p>
          {formation.commentaires && <p className={styles.note}>Commentaire : {formation.commentaires}</p>}
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitre}>Coûts par participant</h3>
          <Informations lignes={[
            ['Coût prévisionnel', formaterEuros(formation.coutPrevisionnel)],
            ['Coût pédagogique', formaterEuros(formation.coutPedagogique)],
            ['Coûts annexes', formaterEuros(formation.coutAnnexes)]
          ]} />
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitre}>Participants</h3>
          <Segments
            libelle="Participants à afficher" valeur={liste} onChange={setListe}
            options={[
              { valeur: 'inscrits', libelle: 'Inscrits', nombre: groupes.inscrits.length },
              { valeur: 'attente', libelle: 'En attente', nombre: attente },
              { valeur: 'autres', libelle: 'Rejets et désistements', nombre: groupes.autres.length }
            ]}
          />
          {personnes.length === 0 ? <p className={styles.note}>Aucun collaborateur dans cette liste.</p> : (
            <ul className={`${styles.personnes} ${styles.espace}`}>
              {personnes.map(({ demande, nom }) => (
                <li key={demande.id}>
                  <button type="button" className={styles.personne} onClick={() => ouvrirPanneau({ type: 'inscription', id: demande.id, depuisFormation: id })}>
                    <Identite nom={nom} detail={`Demande du ${formaterDate(demande.dateDemande)}`} />
                    <span><BadgeDemande demande={demande} /></span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <footer className={styles.pied}>
        <span className={styles.piedGauche}>{pluriel(demandes.length, 'demande', 'demandes')} au total</span>
        <MenuCommunication formationId={id} />
        <Button appearance="primary" icon={<Edit20Regular />} onClick={() => ouvrirPanneau({ type: 'formulaire', id })}>Modifier</Button>
      </footer>
    </>
  );
};

export default DetailFormation;
