import * as React from 'react';
import { Button, Combobox, Field, Input, Option, Textarea } from '@fluentui/react-components';
import { useTipi } from '../../etat/TipiContexte';
import { STATUTS_FORMATION } from '../../modeles/statuts';
import { StatutFormation } from '../../modeles/types';
import { estAVenir } from '../../utilitaires/calculs';
import { anneeDe, trimestreDe } from '../../utilitaires/dates';
import { correspond, pluriel, unique } from '../../utilitaires/format';
import { enOptions, ListeChoix } from '../commun/Filtres';
import { EntetePanneau } from '../panneaux/ElementsPanneau';
import styles from '../panneaux/panneau.module.scss';
import { ErreursFormation, ISaisieFormation, validerFormation, versFormation, versSaisie } from './validerFormation';

const STATUTS_SAISIE: StatutFormation[] = ['brouillon', 'ouverte', 'fermee', 'annulee'];
const ID_FORMULAIRE = 'tipi-formulaire-formation';

/** Champ libre avec suggestions issues du catalogue. Les attributs d'accessibilité viennent de Field. */
const ChampSuggestions: React.FC<{ valeur: string; suggestions: string[]; onChange: (v: string) => void }> =
  ({ valeur, suggestions, onChange, ...accessibilite }) => {
    const connue = suggestions.indexOf(valeur) !== -1;
    const proposees = valeur && !connue ? suggestions.filter(s => correspond(valeur, s)) : suggestions;
    return (
      <Combobox
        {...accessibilite} freeform value={valeur} selectedOptions={connue ? [valeur] : []}
        style={{ minWidth: 0 }} input={{ style: { minWidth: 0, width: '100%' } }} listbox={{ style: { maxHeight: 260 } }}
        onChange={e => onChange(e.target.value)} onOptionSelect={(_, d) => onChange(d.optionText || '')}
      >
        {proposees.map(s => <Option key={s}>{s}</Option>)}
      </Combobox>
    );
  };

interface IOptionsChamp {
  requis?: boolean;
  type?: 'text' | 'date' | 'number';
  suffixe?: string;
  indice?: string;
  large?: boolean;
}

/** Création et modification d'une formation. */
const FormulaireFormation: React.FC<{ id?: string }> = ({ id }) => {
  const {
    etat, jour, trouverFormation, occupation, creerFormation, modifierFormation, ouvrirPanneau, notifier
  } = useTipi();
  const existante = id ? trouverFormation(id) : undefined;
  const inscrits = existante ? occupation(existante).inscrits : 0;
  const [saisie, setSaisie] = React.useState<ISaisieFormation>(() => versSaisie(existante));
  const [soumis, setSoumis] = React.useState(false);
  const formulaire = React.useRef<HTMLFormElement>(null);

  // Les erreurs ne s'affichent qu'après une première tentative, puis se mettent à jour en direct.
  const controler = (): ErreursFormation => validerFormation(saisie, { creation: !existante, inscrits, jour });
  const erreurs = soumis ? controler() : {};
  const nombreErreurs = Object.keys(erreurs).length;

  const changer = (champ: keyof ISaisieFormation): ((valeur: string) => void) => valeur =>
    setSaisie(s => {
      const suivante = { ...s, [champ]: valeur };
      if (champ === 'dateDebut' && valeur) {
        // L'année et le trimestre suivent la date de début, mais restent modifiables.
        suivante.annee = String(anneeDe(valeur));
        suivante.trimestre = trimestreDe(valeur);
        if (!s.dateFin || s.dateFin < valeur) {
          suivante.dateFin = valeur;
        }
      }
      if (champ === 'theme' && valeur !== s.theme) {
        suivante.sousRubrique = '';
      }
      return suivante;
    });

  const etatChamp = (champ: keyof ISaisieFormation): { validationState: 'error' | 'none'; validationMessage?: string } => ({
    validationState: erreurs[champ] ? 'error' : 'none', validationMessage: erreurs[champ]
  });

  const champTexte = (champ: keyof ISaisieFormation, libelle: string, o: IOptionsChamp = {}): React.ReactElement => (
    <Field label={libelle} required={o.requis} hint={o.indice} className={o.large ? styles.large : undefined} {...etatChamp(champ)}>
      <Input
        type={o.type || 'text'} value={saisie[champ]} contentAfter={o.suffixe}
        min={o.type === 'number' ? 0 : undefined} step={o.type === 'number' ? 'any' : undefined}
        style={{ minWidth: 0 }} input={{ style: { minWidth: 0, width: '100%' } }}
        onChange={(_, d) => changer(champ)(d.value)}
      />
    </Field>
  );

  const themes = unique(etat.formations.map(f => f.theme));
  const sousRubriques = unique(etat.formations.filter(f => !saisie.theme || f.theme === saisie.theme).map(f => f.sousRubrique));
  const organismes = unique(etat.formations.map(f => f.organisme));
  const annees = unique([-1, 0, 1, 2].map(n => String(anneeDe(jour) + n)).concat(saisie.annee || []));

  const enregistrer = (): void => {
    setSoumis(true);
    if (Object.keys(controler()).length > 0) {
      // Place le focus sur le premier champ en erreur, une fois les messages affichés.
      window.setTimeout(() => {
        const premier = formulaire.current && formulaire.current.querySelector<HTMLElement>('[aria-invalid="true"]');
        if (premier) {
          premier.focus();
        }
      }, 0);
      return;
    }

    if (!existante) {
      const creee = creerFormation(versFormation(saisie, ''));
      ouvrirPanneau({
        type: 'formation', id: creee.id,
        suite: creee.statut === 'ouverte'
          ? { texte: 'Les inscriptions sont ouvertes.', libelle: 'Annoncer cette formation', modeleId: 'nouvelle' }
          : undefined
      });
      notifier({ titre: 'Formation créée', detail: `${creee.intitule}, ${pluriel(creee.capacite, 'place', 'places')}.` });
      return;
    }

    const formation = versFormation(saisie, existante.id);
    const bilan = modifierFormation(formation);
    const aPrevenir = bilan.organisationModifiee && inscrits > 0 && estAVenir(formation, jour);
    ouvrirPanneau({
      type: 'formation', id: formation.id,
      suite: aPrevenir ? {
        texte: `${pluriel(inscrits, 'inscrit est concerné', 'inscrits sont concernés')} par ce changement.`,
        libelle: 'Prévenir les inscrits', modeleId: 'modification'
      } : undefined
    });
    if (!bilan.modifiee) {
      notifier({ titre: 'Aucune modification à enregistrer', intention: 'info' });
    } else {
      notifier({ titre: 'Formation mise à jour', detail: formation.intitule });
    }
  };

  return (
    <>
      <EntetePanneau titre={existante ? 'Modifier la formation' : 'Créer une formation'}>
        <span>{existante ? existante.intitule : 'Les champs marqués d’un astérisque sont obligatoires.'}</span>
      </EntetePanneau>
      <form ref={formulaire} className={styles.corps} noValidate id={ID_FORMULAIRE} onSubmit={e => { e.preventDefault(); enregistrer(); }}>
        <section className={styles.section}>
          <h3 className={styles.sectionTitre}>Informations générales</h3>
          <div className={styles.grille}>
            {champTexte('intitule', 'Intitulé de la formation', { requis: true, large: true })}
            <Field label="Thème" required {...etatChamp('theme')}>
              <ListeChoix libelle="Thème" valeur={saisie.theme} options={enOptions(themes)} onChange={changer('theme')} largeur="100%" />
            </Field>
            <Field label="Sous-rubrique" required {...etatChamp('sousRubrique')}>
              <ChampSuggestions valeur={saisie.sousRubrique} suggestions={sousRubriques} onChange={changer('sousRubrique')} />
            </Field>
            <Field label="Organisme" required className={styles.large} {...etatChamp('organisme')}>
              <ChampSuggestions valeur={saisie.organisme} suggestions={organismes} onChange={changer('organisme')} />
            </Field>
            <Field label="Description" className={styles.large} hint="Reprise dans les communications aux collaborateurs.">
              <Textarea value={saisie.description} rows={3} resize="vertical" onChange={(_, d) => changer('description')(d.value)} />
            </Field>
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitre}>Organisation</h3>
          <div className={styles.grille}>
            {champTexte('dateDebut', 'Date de début', { requis: true, type: 'date' })}
            {champTexte('dateFin', 'Date de fin', { requis: true, type: 'date' })}
            <Field label="Année" required {...etatChamp('annee')}>
              <ListeChoix libelle="Année" valeur={saisie.annee} options={enOptions(annees)} onChange={changer('annee')} largeur="100%" />
            </Field>
            <Field label="Trimestre" required {...etatChamp('trimestre')}>
              <ListeChoix libelle="Trimestre" valeur={saisie.trimestre} options={enOptions(['T1', 'T2', 'T3', 'T4'])} onChange={changer('trimestre')} largeur="100%" />
            </Field>
            {champTexte('dureeHeures', 'Durée', { requis: true, type: 'number', suffixe: 'heures' })}
            {champTexte('capacite', 'Nombre de places disponibles', {
              requis: true, type: 'number',
              indice: inscrits > 0 ? pluriel(inscrits, 'inscription confirmée', 'inscriptions confirmées') : undefined
            })}
            {champTexte('horaires', 'Horaires')}
            {champTexte('lieu', 'Lieu')}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitre}>Informations financières, par participant</h3>
          <div className={styles.grille}>
            {champTexte('coutPrevisionnel', 'Coût prévisionnel', { requis: true, type: 'number', suffixe: '€' })}
            {champTexte('coutPedagogique', 'Coût pédagogique', { type: 'number', suffixe: '€' })}
            {champTexte('coutAnnexes', 'Coûts annexes', { type: 'number', suffixe: '€' })}
          </div>
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitre}>Informations complémentaires</h3>
          <div className={styles.grille}>
            <Field label="Statut" required className={styles.large} hint="Les statuts « En cours » et « Terminée » sont déduits des dates.">
              <ListeChoix
                libelle="Statut" valeur={saisie.statut} onChange={changer('statut')} largeur="100%"
                options={STATUTS_SAISIE.map(s => ({ valeur: s, libelle: STATUTS_FORMATION[s].libelle }))}
              />
            </Field>
            <Field label="Commentaires" className={styles.large}>
              <Textarea value={saisie.commentaires} rows={2} resize="vertical" onChange={(_, d) => changer('commentaires')(d.value)} />
            </Field>
          </div>
        </section>
      </form>
      <footer className={styles.pied}>
        {nombreErreurs > 0 && (
          <span className={styles.messagePied} role="alert">{pluriel(nombreErreurs, 'champ à corriger', 'champs à corriger')}</span>
        )}
        <Button onClick={() => ouvrirPanneau(existante ? { type: 'formation', id: existante.id } : undefined)}>Annuler</Button>
        <Button appearance="primary" type="submit" form={ID_FORMULAIRE}>{existante ? 'Enregistrer' : 'Créer la formation'}</Button>
      </footer>
    </>
  );
};

export default FormulaireFormation;
