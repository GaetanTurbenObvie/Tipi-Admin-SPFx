import * as React from 'react';
import { IOccupation, NiveauOccupation } from '../../utilitaires/calculs';
import { formaterTaux } from '../../utilitaires/format';
import styles from './commun.module.scss';

const CLASSES_TEXTE: Record<NiveauOccupation, string> = {
  confortable: styles.texteConfortable,
  presqueComplete: styles.textePresqueComplete,
  complete: styles.texteComplete
};

const libelleRestantes = (o: IOccupation): string =>
  o.restantes === 0 ? 'Complet' : `${o.restantes} ${o.restantes > 1 ? 'places restantes' : 'place restante'}`;

const Barre: React.FC<{ occupation: IOccupation }> = ({ occupation: o }) => (
  <div
    className={styles.jaugePiste}
    role="meter" aria-label="Taux de remplissage" aria-valuemin={0} aria-valuemax={o.capacite}
    aria-valuenow={Math.min(o.inscrits, o.capacite)}
    aria-valuetext={`${o.inscrits} inscrits sur ${o.capacite} places, ${libelleRestantes(o).toLowerCase()}`}
  >
    <div className={`${styles.jaugeValeur} ${styles[o.niveau]}`} style={{ width: `${Math.min(100, o.taux * 100)}%` }} />
  </div>
);

/** Jauge compacte : inscrits / capacité et places restantes. */
export const Jauge: React.FC<{ occupation: IOccupation }> = ({ occupation }) => (
  <div className={styles.jauge}>
    <div className={styles.jaugeTextes}>
      <span><strong>{occupation.inscrits}</strong> / {occupation.capacite}</span>
      <span className={CLASSES_TEXTE[occupation.niveau]}>{libelleRestantes(occupation)}</span>
    </div>
    <Barre occupation={occupation} />
  </div>
);

/** Jauge détaillée : capacité, inscrits, places restantes et taux de remplissage. */
export const JaugeDetaillee: React.FC<{ occupation: IOccupation }> = ({ occupation }) => (
  <div className={styles.jaugeGrande}>
    <dl className={styles.jaugeChiffres}>
      <div><dt>Capacité</dt><dd>{occupation.capacite}</dd></div>
      <div><dt>Inscrits</dt><dd>{occupation.inscrits}</dd></div>
      <div><dt>Places restantes</dt><dd>{occupation.restantes}</dd></div>
      <div><dt>Remplissage</dt><dd>{formaterTaux(occupation.taux)}</dd></div>
    </dl>
    <Barre occupation={occupation} />
  </div>
);
