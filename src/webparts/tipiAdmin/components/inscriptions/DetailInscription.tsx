import * as React from 'react';
import { Button, Field, Input, Switch, Textarea } from '@fluentui/react-components';
import { useTipi } from '../../etat/TipiContexte';
import { formaterDate, formaterPeriode } from '../../utilitaires/dates';
import { formaterEuros, pluriel, unique } from '../../utilitaires/format';
import { BadgeDemande } from '../commun/Badge';
import { EtatVide } from '../commun/EtatVide';
import { enOptions, ListeChoix } from '../commun/Filtres';
import { JaugeDetaillee } from '../commun/Jauge';
import { EntetePanneau, Informations } from '../panneaux/ElementsPanneau';
import styles from '../panneaux/panneau.module.scss';
import { appliquerSuivi, ChampNombre, CHAMPS_NOMBRE, estInvalide, ISuivi, versSuivi } from './suiviInscription';

/**
 * Fiche d'une inscription : formation et demande, puis suivi modifiable.
 * En consultation (page Approbations), elle aide à décider : places, déroulement et contenu de la formation.
 */
const DetailInscription: React.FC<{ id: string; depuisFormation?: string; consultation?: boolean }> = ({ id, depuisFormation, consultation }) => {
  const {
    etat, trouverFormation, trouverCollaborateur, occupation, ouvrirPanneau, modifierDemande, notifier
  } = useTipi();
  const demande = etat.demandes.filter(d => d.id === id)[0];
  // Seuls les champs touchés sont mémorisés : une validation faite entre-temps ne les écrase pas.
  const [changements, setChangements] = React.useState<Partial<ISuivi>>({});
  const formation = demande && trouverFormation(demande.formationId);
  const collaborateur = demande && trouverCollaborateur(demande.collaborateurId);

  if (!demande || !formation || !collaborateur) {
    return <><EntetePanneau titre="Inscription introuvable" /><EtatVide titre="Cette inscription n’existe plus." /></>;
  }

  const initial = versSuivi(demande);
  const suivi: ISuivi = { ...initial, ...changements };
  const modifiee = (Object.keys(initial) as (keyof ISuivi)[]).some(champ => initial[champ] !== suivi[champ]);
  const changer = (champ: keyof ISuivi): ((valeur: string | boolean) => void) => valeur =>
    setChangements(c => ({ ...c, [champ]: valeur }));

  const complete = occupation(formation).restantes === 0;
  const retablissementImpossible = demande.desistement && !suivi.desistement && complete;

  const enregistrer = (): void => {
    if (modifierDemande(appliquerSuivi(demande, suivi))) {
      notifier({ titre: 'Inscription mise à jour', detail: `${collaborateur.nom}, ${formation.intitule}.` });
    }
    setChangements({});
  };

  const champNombre = (champ: ChampNombre, libelle: string, suffixe: string): React.ReactElement => {
    const invalide = estInvalide(suivi[champ]);
    return (
      <Field label={libelle} validationState={invalide ? 'error' : 'none'} validationMessage={invalide ? 'Saisissez un nombre positif.' : undefined}>
        <Input
          type="number" min={0} step="any" value={suivi[champ]} contentAfter={suffixe}
          input={{ style: { minWidth: 0, width: '100%' } }} onChange={(_, d) => changer(champ)(d.value)}
        />
      </Field>
    );
  };

  const decisions: [string, React.ReactNode][] = [['Déposée le', formaterDate(demande.dateDemande)]];
  if (consultation) {
    decisions.push(['Manager', demande.manager]);
  }
  if (demande.dateValidationManager) {
    decisions.push(['Décision du manager', formaterDate(demande.dateValidationManager)]);
  }
  if (demande.dateValidationRH) {
    decisions.push(['Décision RH', formaterDate(demande.dateValidationRH)]);
  }
  if (consultation && demande.commentaire) {
    decisions.push(['Commentaire', demande.commentaire]);
  }

  return (
    <>
      <EntetePanneau titre={collaborateur.nom} retour={depuisFormation ? () => ouvrirPanneau({ type: 'formation', id: depuisFormation }) : undefined}>
        <span><BadgeDemande demande={demande} /></span>
        <span>Direction {collaborateur.direction}</span>
        <span>{collaborateur.email}</span>
      </EntetePanneau>
      <div className={styles.corps}>
        <section className={styles.section}>
          <h3 className={styles.sectionTitre}>Formation</h3>
          <Informations lignes={[
            ['Intitulé', formation.intitule],
            ['Organisme', formation.organisme],
            ['Dates', formaterPeriode(formation.dateDebut, formation.dateFin)],
            ['Horaires', formation.horaires || 'À confirmer'],
            ['Durée', pluriel(formation.dureeHeures, 'heure', 'heures')],
            ['Lieu', formation.lieu || 'À confirmer'],
            ['Thème', formation.theme],
            ['Coût prévisionnel', formaterEuros(formation.coutPrevisionnel)]
          ]} />
          {consultation && formation.description && <p className={`${styles.texte} ${styles.espace}`}>{formation.description}</p>}
        </section>

        {consultation && (
          <section className={`${styles.section} ${styles.encadre}`}><JaugeDetaillee occupation={occupation(formation)} /></section>
        )}

        <section className={styles.section}>
          <h3 className={styles.sectionTitre}>Demande</h3>
          <Informations lignes={decisions} />
          {demande.motifRejet && <p className={`${styles.alerte} ${styles.alerteRouge}`}>Motif du rejet : {demande.motifRejet}</p>}
        </section>

        {!consultation && (<section className={styles.section}>
          <h3 className={styles.sectionTitre}>Suivi</h3>
          <div className={styles.grille}>
            <Field label="Manager">
              <ListeChoix
                libelle="Manager" valeur={suivi.manager} onChange={changer('manager')} largeur="100%"
                options={enOptions(unique(etat.collaborateurs.map(c => c.manager).concat(demande.manager)))}
              />
            </Field>
            <Field label="Numéro de commande SAP">
              <Input value={suivi.numeroSap} onChange={(_, d) => changer('numeroSap')(d.value)} />
            </Field>
            {champNombre('heuresCommandees', 'Heures commandées', 'h')}
            {champNombre('heuresRealisees', 'Heures réalisées', 'h')}
            {champNombre('coutPedagogique', 'Coûts pédagogiques', '€')}
            {champNombre('coutAnnexes', 'Coûts annexes', '€')}
            <Field label="Commentaire" className={styles.large}>
              <Textarea value={suivi.commentaire} rows={3} resize="vertical" onChange={(_, d) => changer('commentaire')(d.value)} />
            </Field>
            {demande.statut === 'approuvee' && (
              <Field
                className={styles.large}
                validationState={retablissementImpossible ? 'error' : 'none'}
                validationMessage={retablissementImpossible ? 'La session est complète : l’inscription ne peut pas être rétablie.' : undefined}
              >
                <Switch label="Désistement du collaborateur (libère la place)" checked={suivi.desistement} onChange={(_, d) => changer('desistement')(d.checked)} />
              </Field>
            )}
          </div>
        </section>)}
      </div>
      {!consultation && (<footer className={styles.pied}>
        <Button disabled={!modifiee} onClick={() => setChangements({})}>Annuler les changements</Button>
        <Button
          appearance="primary" onClick={enregistrer}
          disabled={!modifiee || retablissementImpossible || CHAMPS_NOMBRE.some(champ => estInvalide(suivi[champ]))}
        >
          Enregistrer
        </Button>
      </footer>)}
    </>
  );
};

export default DetailInscription;
