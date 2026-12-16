import * as React from 'react';
import { Checkbox } from '@fluentui/react-components';
import { ArrowSort16Regular, ArrowSortDown16Regular, ArrowSortUp16Regular } from '@fluentui/react-icons';
import { LIGNES_PAR_LOT } from '../../config/regles';
import { FiltreColonne, FiltresColonnes, IFiltreColonne } from './FiltreColonne';
import { useLots } from './useLots';
import styles from './tableau.module.scss';

export interface IColonne<T> {
  cle: string;
  titre: string;
  rendu: (ligne: T) => React.ReactNode;
  /** Valeur de tri ; absente, la colonne n'est pas triable. */
  tri?: (ligne: T) => string | number;
  /** Filtre de l'entonnoir : uniquement sur des valeurs lisibles dans la colonne. */
  filtre?: IFiltreColonne;
  droite?: boolean;
  insecable?: boolean;
  largeur?: number | string;
  /** Occupe toute la largeur de la fiche en affichage étroit. */
  pleine?: boolean;
  /** Colonne masquée lorsque la largeur est intermédiaire (information présente ailleurs). */
  secondaire?: boolean;
}

export interface ITri {
  cle: string;
  decroissant: boolean;
}

export interface ITableauDonneesProps<T> {
  /** Description du tableau pour les lecteurs d'écran. */
  libelle: string;
  colonnes: IColonne<T>[];
  lignes: T[];
  cleLigne: (ligne: T) => string;
  triInitial: ITri;
  vide: React.ReactNode;
  onLigne?: (ligne: T) => void;
  selection?: {
    ids: string[];
    onChange: (ids: string[]) => void;
    libelleLigne: (ligne: T) => string;
  };
  /** Le défilement revient en haut lorsque cette valeur change (filtres, onglet…). */
  cleDefilement?: string;
}

const comparer = (a: string | number, b: string | number): number =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'fr');

/**
 * Tableau générique : tri et filtres dans les en-têtes, sélection multiple, repli en fiches sur petite largeur.
 * Les en-têtes restent fixes et les lignes défilent dans la hauteur disponible.
 */
export function TableauDonnees<T>(props: ITableauDonneesProps<T>): React.ReactElement {
  const { libelle, colonnes, lignes, cleLigne, triInitial, vide, onLigne, selection, cleDefilement } = props;
  const zone = React.useRef<HTMLDivElement>(null);
  const [tri, setTri] = React.useState<ITri>(triInitial);
  const { limite, sentinelle } = useLots(lignes.length, LIGNES_PAR_LOT, `${tri.cle}${tri.decroissant}${cleDefilement}`);

  React.useEffect(() => {
    if (zone.current) {
      zone.current.scrollTop = 0;
    }
  }, [tri, cleDefilement]);

  const triees = React.useMemo(() => {
    const colonne = colonnes.filter(c => c.cle === tri.cle)[0];
    if (!colonne || !colonne.tri) {
      return lignes;
    }
    const valeur = colonne.tri;
    const sens = tri.decroissant ? -1 : 1;
    return lignes.slice().sort((a, b) => sens * comparer(valeur(a), valeur(b)));
  }, [lignes, colonnes, tri]);

  const visibles = triees.slice(0, limite);

  const basculer = (id: string): void => {
    if (selection) {
      selection.onChange(selection.ids.indexOf(id) === -1
        ? selection.ids.concat(id) : selection.ids.filter(autre => autre !== id));
    }
  };

  const changerTri = (cle: string): void => {
    setTri(t => ({ cle, decroissant: t.cle === cle ? !t.decroissant : false }));
  };

  return (
    <div className={styles.cadre}>
      {/* En fiches, les en-têtes de colonnes sont masqués : les filtres passent au-dessus. */}
      {colonnes.some(c => !!c.filtre) && <div className={styles.filtresEtroits}><FiltresColonnes colonnes={colonnes} /></div>}
      <div className={styles.defilement} ref={zone}>
        <table className={styles.tableau} aria-label={libelle}>
          <thead>
            <tr>
              {selection && <th className={styles.caseCochee} aria-label="Sélection" />}
              {colonnes.map(c => {
                const actif = tri.cle === c.cle;
                return (
                  <th
                    key={c.cle} className={`${c.droite ? styles.droite : ''} ${c.secondaire ? styles.secondaire : ''}`} style={{ width: c.largeur }}
                    aria-sort={actif ? (tri.decroissant ? 'descending' : 'ascending') : undefined}
                  >
                    <span className={styles.titreColonne}>
                    {c.tri ? (
                      <button type="button" className={`${styles.tri} ${actif ? styles.triActif : ''}`} onClick={() => changerTri(c.cle)}>
                        {c.titre}
                        {actif ? (tri.decroissant ? <ArrowSortDown16Regular /> : <ArrowSortUp16Regular />) : <ArrowSort16Regular />}
                      </button>
                    ) : c.titre}
                    {c.filtre && <FiltreColonne colonne={c.titre} filtre={c.filtre} />}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visibles.map(ligne => {
              const id = cleLigne(ligne);
              const cochee = !!selection && selection.ids.indexOf(id) !== -1;
              return (
                <tr
                  key={id}
                  className={`${styles.ligne} ${onLigne ? styles.cliquable : ''} ${cochee ? styles.selectionnee : ''}`}
                  aria-selected={selection ? cochee : undefined}
                  onClick={onLigne ? () => onLigne(ligne) : undefined}
                >
                  {selection && (
                    <td className={`${styles.caseCochee} ${styles.pleine}`} onClick={e => e.stopPropagation()}>
                      <Checkbox aria-label={selection.libelleLigne(ligne)} checked={cochee} onChange={() => basculer(id)} />
                    </td>
                  )}
                  {colonnes.map(c => (
                    <td
                      key={c.cle} data-libelle={c.titre || undefined}
                      className={`${c.droite ? styles.droite : ''} ${c.insecable ? styles.insecable : ''} ${c.pleine ? styles.pleine : ''} ${c.secondaire ? styles.secondaire : ''}`}
                    >
                      {c.rendu(ligne)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
        {lignes.length === 0 && vide}
        {limite < lignes.length && <div ref={sentinelle} className={styles.sentinelle} />}
      </div>
    </div>
  );
}

/** Zone d'actions d'une ligne : les clics n'ouvrent pas le détail de la ligne. */
export const ActionsLigne: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span onClick={e => e.stopPropagation()} style={{ display: 'inline-flex', gap: 2, whiteSpace: 'nowrap' }}>{children}</span>
);
