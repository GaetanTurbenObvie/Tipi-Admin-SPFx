import * as React from 'react';
import { Dropdown, Option, SearchBox } from '@fluentui/react-components';
import styles from './commun.module.scss';

export interface IOption {
  valeur: string;
  libelle: string;
}

/** Transforme une liste de textes en options. */
export const enOptions = (valeurs: string[]): IOption[] => valeurs.map(v => ({ valeur: v, libelle: v }));

export interface IListeChoixProps {
  libelle: string;
  valeur: string;
  options: IOption[];
  onChange: (valeur: string) => void;
  /** Libellé de l'option « tous » (valeur vide). Absent : un choix est obligatoire. */
  tous?: string;
  largeur?: number | string;
  disabled?: boolean;
}

/** Liste déroulante de filtre. */
export const ListeChoix: React.FC<IListeChoixProps> = ({ libelle, valeur, options, onChange, tous, largeur, disabled }) => {
  const liste = tous === undefined ? options : [{ valeur: '', libelle: tous }].concat(options);
  const choisie = liste.filter(o => o.valeur === valeur)[0];
  return (
    <Dropdown
      aria-label={libelle}
      disabled={disabled}
      value={choisie ? choisie.libelle : ''}
      selectedOptions={[valeur]}
      onOptionSelect={(_, donnees) => onChange(donnees.optionValue || '')}
      style={{ minWidth: 0, width: largeur || 170, maxWidth: '100%' }}
      button={{ children: <span className={styles.valeurListe}>{choisie ? choisie.libelle : '\u00a0'}</span> }}
      listbox={{ style: { maxHeight: 320, width: 'max-content', minWidth: typeof largeur === 'number' ? Math.min(largeur, 180) : 180, maxWidth: 420 } }}
      positioning={{ position: 'below', align: 'start' }}
    >
      {liste.map(o => <Option key={o.valeur || '_tous'} value={o.valeur} text={o.libelle}>{o.libelle}</Option>)}
    </Dropdown>
  );
};

export const Recherche: React.FC<{ valeur: string; onChange: (valeur: string) => void; invite: string }> =
  ({ valeur, onChange, invite }) => (
    <SearchBox
      className={styles.filtreRecherche}
      value={valeur}
      placeholder={invite}
      aria-label={invite}
      onChange={(_, donnees) => onChange(donnees.value)}
    />
  );

export interface IBarreOutilsProps {
  /** Onglets affichés à gauche. */
  onglets: React.ReactNode;
  recherche: string;
  onRecherche: (valeur: string) => void;
  invite: string;
  /** Année affichée ; vide : toutes. Sans `onAnnee`, le choix de l'année n'est pas proposé. */
  annee?: string;
  annees?: string[];
  onAnnee?: (annee: string) => void;
  /** Date sur laquelle porte l'année. */
  libelleAnnee?: string;
  /** Actions propres à la page, à droite de la recherche. */
  children?: React.ReactNode;
}

/** Ligne d'outils commune aux pages de liste : onglets à gauche ; années, recherche et actions à droite. */
export const BarreOutils: React.FC<IBarreOutilsProps> = ({ onglets, recherche, onRecherche, invite, annee = '', annees = [], onAnnee, libelleAnnee = 'Année', children }) => (
  <div className={styles.outils}>
    {onglets}
    <div className={styles.outilsDroite}>
      {onAnnee && <span title={libelleAnnee}><ListeChoix libelle={libelleAnnee} valeur={annee} tous="Toutes les années" options={enOptions(annees)} onChange={onAnnee} largeur={158} /></span>}
      <Recherche valeur={recherche} onChange={onRecherche} invite={invite} />
      {children}
    </div>
  </div>
);

export interface ISegmentsProps {
  libelle: string;
  valeur: string;
  options: (IOption & { nombre?: number; icone?: React.ReactElement; iconeSeule?: boolean })[];
  onChange: (valeur: string) => void;
}

/** Contrôle segmenté pour basculer entre quelques vues. */
export const Segments: React.FC<ISegmentsProps> = ({ libelle, valeur, options, onChange }) => (
  <div className={styles.segments} role="group" aria-label={libelle}>
    {options.map(o => (
      <button
        key={o.valeur} type="button" aria-pressed={o.valeur === valeur}
        aria-label={o.iconeSeule ? o.libelle : undefined} title={o.iconeSeule ? o.libelle : undefined}
        className={`${styles.segment} ${o.valeur === valeur ? styles.segmentActif : ''}`}
        onClick={() => onChange(o.valeur)}
      >
        {o.icone}{!o.iconeSeule && o.libelle}
        {o.nombre !== undefined && <span className={styles.compteur}>{o.nombre}</span>}
      </button>
    ))}
  </div>
);
