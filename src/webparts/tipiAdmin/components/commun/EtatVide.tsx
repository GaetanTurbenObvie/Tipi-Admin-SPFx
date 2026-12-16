import * as React from 'react';
import { Button } from '@fluentui/react-components';
import styles from './commun.module.scss';

export interface IEtatVideProps {
  titre: string;
  texte?: string;
  action?: { libelle: string; executer: () => void };
}

export const EtatVide: React.FC<IEtatVideProps> = ({ titre, texte, action }) => (
  <div className={styles.vide}>
    <strong>{titre}</strong>
    {texte && <p>{texte}</p>}
    {action && <Button onClick={action.executer}>{action.libelle}</Button>}
  </div>
);
