import * as React from 'react';
import { Menu, MenuGroup, MenuGroupHeader, MenuItemCheckbox, MenuList, MenuPopover, MenuTrigger } from '@fluentui/react-components';
import { CheckboxChecked20Filled, CheckboxUnchecked20Regular, Filter16Filled, Filter16Regular } from '@fluentui/react-icons';
import { IOption } from '../commun/Filtres';
import styles from './tableau.module.scss';

/** Critère de filtrage proposé dans l'en-tête d'une colonne. */
export interface IFiltreColonne {
  libelle: string;
  /** Valeurs cochées ; vide : aucun filtre. */
  valeurs: string[];
  /** Libellé de l'option qui retire le filtre. */
  tous: string;
  options: IOption[];
  onChange: (valeurs: string[]) => void;
}

const TOUS = '*';

/** Option à cocher : la case reste visible même décochée, pour montrer que le choix est multiple. */
const Case: React.FC<{ nom: string; valeur: string; cochee: boolean; children: React.ReactNode }> = ({ nom, valeur, cochee, children }) => (
  <MenuItemCheckbox
    name={nom} value={valeur}
    checkmark={{
      style: { visibility: 'visible', width: 20, height: 20, marginTop: 0, color: cochee ? 'var(--tipiBleu)' : 'var(--tipiTaupe)' },
      children: cochee ? <CheckboxChecked20Filled /> : <CheckboxUnchecked20Regular />
    }}
  >
    {children}
  </MenuItemCheckbox>
);

const changer = (filtre: IFiltreColonne, cochees: string[]): void => {
  const toutDemande = filtre.valeurs.length > 0 && cochees.indexOf(TOUS) !== -1;
  const retenues = toutDemande ? [] : filtre.options.map(o => o.valeur).filter(v => cochees.indexOf(v) !== -1);
  // Tout cocher une à une revient à ne pas filtrer.
  filtre.onChange(retenues.length === filtre.options.length ? [] : retenues);
};

/** Libellés des valeurs cochées. */
const choixDe = (filtre: IFiltreColonne): string[] =>
  filtre.options.filter(o => filtre.valeurs.indexOf(o.valeur) !== -1).map(o => o.libelle);

/** Menu de cases à cocher, ouvert par le bouton fourni. */
const MenuFiltre: React.FC<{ filtre: IFiltreColonne; children: React.ReactElement }> = ({ filtre, children }) => (
  <Menu
    persistOnItemClick
    checkedValues={{ [filtre.libelle]: filtre.valeurs.length ? filtre.valeurs : [TOUS] }}
    onCheckedValueChange={(_, { checkedItems }) => changer(filtre, checkedItems)}
  >
    <MenuTrigger disableButtonEnhancement>{children}</MenuTrigger>
    <MenuPopover style={{ maxHeight: 360, maxWidth: 420, overflowY: 'auto' }}>
      <MenuList>
        <MenuGroup>
          <MenuGroupHeader>{filtre.libelle}</MenuGroupHeader>
          <Case nom={filtre.libelle} valeur={TOUS} cochee={filtre.valeurs.length === 0}>{filtre.tous}</Case>
          {filtre.options.map(o => <Case key={o.valeur} nom={filtre.libelle} valeur={o.valeur} cochee={filtre.valeurs.indexOf(o.valeur) !== -1}>{o.libelle}</Case>)}
        </MenuGroup>
      </MenuList>
    </MenuPopover>
  </Menu>
);

/** Bouton entonnoir et son menu. Avec un titre, le bouton affiche aussi le nom de la colonne. */
export const FiltreColonne: React.FC<{ colonne: string; filtre: IFiltreColonne; avecTitre?: boolean }> = ({ colonne, filtre, avecTitre }) => {
  const choix = choixDe(filtre).join(', ');
  return (
    <MenuFiltre filtre={filtre}>
      <button
        type="button" className={`${styles.filtre} ${choix ? styles.filtreActif : ''} ${avecTitre ? styles.filtreTitre : ''}`}
        title={choix ? `Filtre : ${choix}` : `Filtrer par ${filtre.libelle.toLowerCase()}`}
        aria-label={`Filtrer la colonne ${colonne}${choix ? `, filtre actif : ${choix}` : ''}`}
      >
        {choix ? <Filter16Filled /> : <Filter16Regular />}
        {avecTitre && <span>{choix || colonne}</span>}
      </button>
    </MenuFiltre>
  );
};

/** Filtres des colonnes présentés en ligne, lorsque les en-têtes du tableau ne sont pas affichés. */
export const FiltresColonnes: React.FC<{ colonnes: { cle: string; titre: string; filtre?: IFiltreColonne }[] }> = ({ colonnes }) => (
  <div className={styles.filtresLigne}>
    {colonnes.map(c => c.filtre && <FiltreColonne key={c.cle} colonne={c.titre} filtre={c.filtre} avecTitre />)}
  </div>
);
