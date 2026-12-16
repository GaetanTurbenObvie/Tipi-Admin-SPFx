import * as React from 'react';
import { IClassement } from '../../utilitaires/calculs';
import { pluriel } from '../../utilitaires/format';
import styles from './graphiques.module.scss';

export interface IClassementFormationsProps {
  donnees: IClassement[];
  onFormation: (intitule: string) => void;
}

/** Formations les plus demandées : la barre représente le nombre de demandes. */
export const ClassementFormations: React.FC<IClassementFormationsProps> = ({ donnees, onFormation }) => {
  const maximum = Math.max(1, ...donnees.map(d => d.demandes));
  return (
    <ol className={styles.classement}>
      {donnees.map(d => (
        <li key={d.intitule}>
          <button type="button" className={styles.rang} onClick={() => onFormation(d.intitule)} title={d.intitule}>
            <span className={styles.rangTextes}>
              <span className={styles.rangTitre}>{d.intitule}</span>
              <span className={styles.rangDetail}>{pluriel(d.participants, 'participant', 'participants')}</span>
            </span>
            <span className={styles.rangBarre}>
              <i style={{ width: `${(d.demandes / maximum) * 88}%` }} />
              <span aria-label={pluriel(d.demandes, 'demande', 'demandes')}>{d.demandes}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
};
