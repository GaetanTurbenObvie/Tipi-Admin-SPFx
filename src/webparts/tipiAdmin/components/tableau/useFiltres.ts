import * as React from 'react';
import { IOption } from '../commun/Filtres';
import { IFiltreColonne } from './FiltreColonne';

/** Valeurs retenues par critère ; une liste vide signifie « tout afficher ». */
type Choix = Record<string, string[]>;

export interface IFiltres {
  /** Indique si une valeur passe le filtre du critère. */
  retient: (critere: string, valeur: string) => boolean;
  /** Décrit le filtre à placer dans l'en-tête d'une colonne. */
  filtre: (critere: string, libelle: string, tous: string, options: IOption[]) => IFiltreColonne;
  actifs: boolean;
  reinitialiser: () => void;
  /** Change dès qu'un filtre change. */
  signature: string;
}

/** Filtres à choix multiple placés dans les en-têtes de colonnes. */
export const useFiltres = (): IFiltres => {
  const [choix, setChoix] = React.useState<Choix>({});

  const retient = React.useCallback((critere: string, valeur: string): boolean => {
    const retenues = choix[critere] || [];
    return retenues.length === 0 || retenues.indexOf(valeur) !== -1;
  }, [choix]);

  return {
    retient,
    filtre: (critere, libelle, tous, options) => ({
      libelle, tous, options, valeurs: choix[critere] || [],
      onChange: retenues => setChoix(c => ({ ...c, [critere]: retenues }))
    }),
    actifs: Object.keys(choix).some(c => choix[c].length > 0),
    reinitialiser: () => setChoix({}),
    signature: JSON.stringify(choix)
  };
};
