import * as React from 'react';
import { Combobox, Option, OptionGroup } from '@fluentui/react-components';
import { ICollaborateur } from '../../modeles/types';
import { correspond, pluriel, unique } from '../../utilitaires/format';

const FORMAT_ADRESSE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const GROUPE = 'groupe:';
const TOUS = `${GROUPE}*`;

export interface ISelecteurPersonnesProps {
  annuaire: ICollaborateur[];
  /** Identifiants ou adresses déjà choisis : ils ne sont plus proposés. */
  choisis: string[];
  onAjouter: (ids: string[]) => void;
}

/**
 * Ajout de destinataires : une personne de l'annuaire, une direction entière ou une adresse saisie.
 * Dans la version connectée, l'annuaire sera celui de l'entreprise (Microsoft Entra ID).
 */
export const SelecteurPersonnes: React.FC<ISelecteurPersonnesProps> = ({ annuaire, choisis, onAjouter }) => {
  const [texte, setTexte] = React.useState('');
  const [ouvert, setOuvert] = React.useState(false);
  const recherche = texte.trim();

  const libres = annuaire.filter(c => choisis.indexOf(c.id) === -1);
  const personnes = libres.filter(c => !recherche || correspond(recherche, c.nom, c.email, c.direction));
  const directions = unique(libres.map(c => c.direction)).filter(d => !recherche || correspond(recherche, `Direction ${d}`));
  const adresse = recherche.toLowerCase();
  const adresseNouvelle = FORMAT_ADRESSE.test(adresse) && choisis.indexOf(adresse) === -1 && !annuaire.some(c => c.email === adresse);

  const choisir = (valeur: string | undefined): void => {
    setTexte('');
    setOuvert(false);
    if (valeur === TOUS) {
      onAjouter(libres.map(c => c.id));
    } else if (valeur && valeur.indexOf(GROUPE) === 0) {
      onAjouter(libres.filter(c => c.direction === valeur.slice(GROUPE.length)).map(c => c.id));
    } else if (valeur) {
      onAjouter([valeur]);
    }
  };

  /** Entrée valide l'adresse saisie, ou la seule personne qui correspond. */
  const valider = (e: React.KeyboardEvent): void => {
    const seule = recherche && personnes.length === 1 && directions.length === 0 ? personnes[0].id : undefined;
    if (e.key === 'Enter' && (adresseNouvelle || seule)) {
      e.preventDefault();
      e.stopPropagation();
      choisir(adresseNouvelle ? adresse : seule);
    }
  };

  return (
    <Combobox
      open={ouvert} onOpenChange={(_, d) => setOuvert(d.open)} onKeyDownCapture={valider}
      aria-label="Ajouter des destinataires" placeholder="Nom, direction ou adresse email" freeform
      value={texte} selectedOptions={[]} onChange={e => { setTexte(e.target.value); setOuvert(true); }} onOptionSelect={(_, d) => choisir(d.optionValue)}
      style={{ minWidth: 0, width: '100%' }} input={{ style: { minWidth: 0, width: '100%' } }} listbox={{ style: { maxHeight: 300 } }} positioning={{ position: 'below', align: 'start', fallbackPositions: ['above'] }}
    >
      {adresseNouvelle && <Option value={adresse} text={adresse}>{`Ajouter ${adresse}`}</Option>}
      {directions.length > 0 && (
        <OptionGroup label="Groupes">
          {!recherche && <Option value={TOUS} text="Tout l’annuaire">{`Tout l’annuaire (${libres.length})`}</Option>}
          {directions.map(d => (
            <Option key={d} value={GROUPE + d} text={`Direction ${d}`}>{`Direction ${d} (${libres.filter(c => c.direction === d).length})`}</Option>
          ))}
        </OptionGroup>
      )}
      {personnes.length > 0 && (
        <OptionGroup label="Personnes">
          {personnes.map(c => <Option key={c.id} value={c.id} text={c.nom}>{`${c.nom}, ${c.direction}`}</Option>)}
        </OptionGroup>
      )}
      {!adresseNouvelle && directions.length === 0 && personnes.length === 0 && (
        <Option disabled value="" text="">{`${pluriel(0, 'résultat', 'résultats')}. Saisissez une adresse email complète.`}</Option>
      )}
    </Combobox>
  );
};
