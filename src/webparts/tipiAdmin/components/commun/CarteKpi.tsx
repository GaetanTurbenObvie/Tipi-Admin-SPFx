import * as React from 'react';
import { Tonalite } from '../../modeles/statuts';
import { formaterNombre } from '../../utilitaires/format';
import styles from './commun.module.scss';

export interface ICarteKpiProps {
  libelle: string;
  valeur: number;
  detail: string;
  icone: React.ReactElement;
  tonalite: Tonalite;
  onClick: () => void;
}

/** Indicateur clé, cliquable pour ouvrir la page correspondante. */
export const CarteKpi: React.FC<ICarteKpiProps> = ({ libelle, valeur, detail, icone, tonalite, onClick }) => (
  <button type="button" className={styles.kpi} onClick={onClick}>
    <span className={styles.kpiEntete}>
      <span className={styles.kpiValeur}>{formaterNombre(valeur)}</span>
      <span className={`${styles.kpiIcone} ${styles[tonalite]}`} aria-hidden="true">{icone}</span>
    </span>
    <span className={styles.kpiLibelle}>{libelle}</span>
    <span className={styles.kpiDetail}>{detail}</span>
  </button>
);
