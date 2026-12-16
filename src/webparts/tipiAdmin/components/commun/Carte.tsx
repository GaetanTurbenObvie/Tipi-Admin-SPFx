import * as React from 'react';
import styles from './commun.module.scss';

export interface ICarteProps {
  titre: string;
  sousTitre?: string;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export const Carte: React.FC<ICarteProps> = ({ titre, sousTitre, actions, className, children }) => (
  <section className={`${styles.carte} ${className || ''}`} aria-label={titre}>
    <header className={styles.carteEntete}>
      <div>
        <h3 className={styles.carteTitre}>{titre}</h3>
        {sousTitre && <p className={styles.carteSousTitre}>{sousTitre}</p>}
      </div>
      {actions && <div className={styles.carteActions}>{actions}</div>}
    </header>
    {children}
  </section>
);
