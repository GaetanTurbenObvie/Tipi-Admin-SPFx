import * as React from 'react';
import { Button, Field, Input } from '@fluentui/react-components';
import { useTipi } from '../../etat/TipiContexte';
import { IFormation } from '../../modeles/types';
import { pluriel } from '../../utilitaires/format';
import styles from '../panneaux/panneau.module.scss';

/** Modification rapide du nombre de places, sans ouvrir le formulaire complet. */
export const EditionPlaces: React.FC<{ formation: IFormation; inscrits: number }> = ({ formation, inscrits }) => {
  const { modifierFormation, notifier } = useTipi();
  const [edition, setEdition] = React.useState(false);
  const [valeur, setValeur] = React.useState('');
  const capacite = Number(valeur);

  let erreur: string | undefined;
  if (!/^\d+$/.test(valeur) || capacite < 1) {
    erreur = 'Saisissez un nombre entier supérieur à 0.';
  } else if (capacite < inscrits) {
    erreur = `${pluriel(inscrits, 'inscription est déjà confirmée', 'inscriptions sont déjà confirmées')}.`;
  }

  const enregistrer = (e: React.FormEvent): void => {
    e.preventDefault();
    if (erreur) {
      return;
    }
    if (modifierFormation({ ...formation, capacite }).modifiee) {
      notifier({ titre: 'Nombre de places mis à jour', detail: `${formation.intitule} : ${pluriel(capacite, 'place', 'places')}.` });
    }
    setEdition(false);
  };

  if (!edition) {
    return (
      <div className={styles.ligneActions}>
        <Button size="small" onClick={() => { setValeur(String(formation.capacite)); setEdition(true); }}>Modifier le nombre de places</Button>
      </div>
    );
  }
  return (
    <form className={styles.ligneActions} noValidate onSubmit={enregistrer}>
      <Field validationMessage={erreur} validationState={erreur ? 'error' : 'none'}>
        <Input type="number" min={Math.max(1, inscrits)} value={valeur} aria-label="Nombre de places" style={{ width: 130 }} onChange={(_, d) => setValeur(d.value)} />
      </Field>
      <Button appearance="primary" type="submit" disabled={!!erreur}>Enregistrer</Button>
      <Button onClick={() => setEdition(false)}>Annuler</Button>
    </form>
  );
};
