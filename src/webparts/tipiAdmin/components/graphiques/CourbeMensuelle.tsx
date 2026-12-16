import * as React from 'react';
import { COULEURS } from '../../theme/tipiTheme';
import { MOIS_COURTS, MOIS_LONGS } from '../../utilitaires/dates';
import styles from './graphiques.module.scss';

const HAUTEUR = 205;
const MARGE = { haut: 14, droite: 14, bas: 28, gauche: 34 };

/** Mesure la largeur disponible pour dessiner le graphique à l'échelle réelle. */
const useLargeur = (): [React.RefObject<HTMLDivElement>, number] => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = React.useState(0);
  React.useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return undefined;
    }
    const mesurer = (): void => setLargeur(element.clientWidth);
    mesurer();
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(element);
    return () => observateur.disconnect();
  }, []);
  return [ref, largeur];
};

/** Graduations « rondes » couvrant le maximum. */
const graduer = (maximum: number): number[] => {
  const pas = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter(p => maximum / p <= 5)[0] || 2000;
  const graduations: number[] = [];
  for (let v = 0; v < maximum + pas; v += pas) {
    graduations.push(v);
  }
  return graduations;
};

export interface ICourbeMensuelleProps {
  annee: number;
  valeurs: number[];
  precedentes: number[];
  /** Dernier mois à tracer pour l'année affichée (les mois futurs sont omis). */
  dernierMois: number;
}

/** Demandes par mois, comparées à l'année précédente. */
export const CourbeMensuelle: React.FC<ICourbeMensuelleProps> = ({ annee, valeurs, precedentes, dernierMois }) => {
  const [ref, largeur] = useLargeur();
  const [mois, setMois] = React.useState<number | undefined>(undefined);

  const graduations = graduer(Math.max(1, ...valeurs, ...precedentes));
  const sommet = graduations[graduations.length - 1];
  const x = (m: number): number => MARGE.gauche + (m * (largeur - MARGE.gauche - MARGE.droite)) / 11;
  const y = (v: number): number => HAUTEUR - MARGE.bas - (v / sommet) * (HAUTEUR - MARGE.haut - MARGE.bas);
  const tracer = (liste: number[]): string => liste.map((v, m) => `${m ? 'L' : 'M'}${x(m).toFixed(1)},${y(v).toFixed(1)}`).join('');

  const courantes = valeurs.slice(0, dernierMois + 1);
  const comparer = precedentes.some(v => v > 0);

  const suivre = (e: React.MouseEvent<SVGSVGElement>): void => {
    const position = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const m = Math.round(((position - MARGE.gauche) / (largeur - MARGE.gauche - MARGE.droite)) * 11);
    setMois(Math.max(0, Math.min(11, m)));
  };

  const clavier = (e: React.KeyboardEvent): void => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const sens = e.key === 'ArrowRight' ? 1 : -1;
      setMois(m => (m === undefined ? 0 : Math.max(0, Math.min(11, m + sens))));
    }
  };

  return (
    <div>
      <div className={styles.series}>
        <span><i style={{ background: COULEURS.tipiBleuVif }} />{annee}</span>
        {comparer && <span><i style={{ background: COULEURS.tipiBeige }} />{annee - 1}</span>}
      </div>
      <div className={styles.courbe} ref={ref} style={{ height: HAUTEUR }}>
        {largeur > 0 && (
          <svg
            width={largeur} height={HAUTEUR} tabIndex={0} role="img"
            aria-label={`Demandes déposées par mois en ${annee}. Utilisez les flèches pour parcourir les mois.`}
            onMouseMove={suivre} onMouseLeave={() => setMois(undefined)} onKeyDown={clavier} onBlur={() => setMois(undefined)}
          >
            {graduations.map(g => (
              <g key={g}>
                <line x1={MARGE.gauche} x2={largeur - MARGE.droite} y1={y(g)} y2={y(g)} stroke={COULEURS.tipiTrait} />
                <text x={MARGE.gauche - 10} y={y(g) + 4} textAnchor="end">{g}</text>
              </g>
            ))}
            {MOIS_COURTS.map((nom, m) => (largeur > 480 || m % 2 === 0) && (
              <text key={nom} x={x(m)} y={HAUTEUR - 6} textAnchor="middle">{nom}</text>
            ))}
            {mois !== undefined && (
              <line x1={x(mois)} x2={x(mois)} y1={MARGE.haut} y2={HAUTEUR - MARGE.bas} stroke={COULEURS.tipiTaupe} />
            )}
            {comparer && <path d={tracer(precedentes)} fill="none" stroke={COULEURS.tipiBeige} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
            {courantes.length > 1 && (
              <path key={`aire${annee}`} className={styles.aire} d={`${tracer(courantes)}L${x(courantes.length - 1)},${y(0)}L${x(0)},${y(0)}Z`} fill={COULEURS.tipiBleuVif} opacity="0.1" />
            )}
            <path key={annee} className={styles.trace} pathLength={1} d={tracer(courantes)} fill="none" stroke={COULEURS.tipiBleuVif} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {courantes.map((v, m) => (m === mois || (mois === undefined && m === courantes.length - 1)) && (
              <circle key={m} cx={x(m)} cy={y(v)} r="5" fill={COULEURS.tipiBleuVif} stroke="#fff" strokeWidth="2" />
            ))}
            {comparer && mois !== undefined && (
              <circle cx={x(mois)} cy={y(precedentes[mois])} r="5" fill={COULEURS.tipiBeige} stroke="#fff" strokeWidth="2" />
            )}
          </svg>
        )}
        {mois !== undefined && (
          <div
            className={styles.infobulle} role="status"
            style={mois < 6 ? { left: x(mois) + 14, top: 10 } : { right: largeur - x(mois) + 14, top: 10 }}
          >
            <strong>{MOIS_LONGS[mois].charAt(0).toUpperCase() + MOIS_LONGS[mois].slice(1)}</strong>
            <span><i style={{ background: '#7fa3ea' }} />{annee}<b>{mois <= dernierMois ? valeurs[mois] : 'à venir'}</b></span>
            {comparer && <span><i style={{ background: COULEURS.tipiBeige }} />{annee - 1}<b>{precedentes[mois]}</b></span>}
          </div>
        )}
      </div>
    </div>
  );
};

/** Équivalent tabulaire de la courbe. */
export const DonneesMensuelles: React.FC<ICourbeMensuelleProps> = ({ annee, valeurs, precedentes, dernierMois }) => (
  <table className={styles.donnees}>
    <thead><tr><th>Mois</th><th>{annee}</th><th>{annee - 1}</th></tr></thead>
    <tbody>
      {MOIS_LONGS.map((nom, m) => (
        <tr key={nom}><th scope="row">{nom}</th><td>{m <= dernierMois ? valeurs[m] : '–'}</td><td>{precedentes[m]}</td></tr>
      ))}
    </tbody>
  </table>
);
