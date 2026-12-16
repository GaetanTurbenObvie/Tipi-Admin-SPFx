import * as React from 'react';
import { SearchBox } from '@fluentui/react-components';
import { useTipi } from '../../etat/TipiContexte';
import { IFormation } from '../../modeles/types';
import { formaterDate } from '../../utilitaires/dates';
import { correspond, pluriel } from '../../utilitaires/format';
import styles from './coque.module.scss';

const LIMITE = 5;

/** Recherche transversale : affiche une formation dans la page Formations, un collaborateur dans la page Inscriptions. */
const RechercheGlobale: React.FC = () => {
  const { etat, jour, naviguer } = useTipi();
  const [texte, setTexte] = React.useState('');
  const [ouvert, setOuvert] = React.useState(false);
  const actif = ouvert && texte.trim().length >= 2;

  const resultats = React.useMemo(() => {
    if (!actif) {
      return { formations: [], collaborateurs: [] };
    }
    // Une seule proposition par intitulé : ses sessions sont ensuite listées dans la page Formations.
    const parIntitule: Record<string, IFormation[]> = {};
    etat.formations
      .filter(f => correspond(texte, f.intitule, f.theme, f.organisme))
      .forEach(f => { parIntitule[f.intitule] = (parIntitule[f.intitule] || []).concat(f); });
    const formations = Object.keys(parIntitule).map(intitule => {
      const dates = parIntitule[intitule].map(f => f.dateDebut).sort();
      return { intitule, nombre: dates.length, prochaine: dates.filter(d => d >= jour)[0], derniere: dates[dates.length - 1] };
    });
    return {
      // Les formations qui ont une session à venir d'abord, de la plus proche à la plus lointaine.
      formations: formations
        .sort((a, b) => Number(!!b.prochaine) - Number(!!a.prochaine) ||
          (a.prochaine && b.prochaine ? a.prochaine.localeCompare(b.prochaine) : b.derniere.localeCompare(a.derniere)))
        .slice(0, LIMITE),
      collaborateurs: etat.collaborateurs.filter(c => correspond(texte, c.nom)).slice(0, LIMITE)
    };
  }, [actif, texte, etat, jour]);

  const choisir = (action: () => void): void => {
    setTexte('');
    setOuvert(false);
    action();
  };

  return (
    <div
      className={styles.recherche}
      onFocus={() => setOuvert(true)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) { setOuvert(false); } }}
      onKeyDown={e => { if (e.key === 'Escape') { setOuvert(false); } }}
    >
      <SearchBox
        className={styles.champRecherche} style={{ maxWidth: 'none' }}
        placeholder="Rechercher dans TIPI" aria-label="Rechercher une formation ou un collaborateur"
        value={texte} onChange={(_, d) => { setTexte(d.value); setOuvert(true); }}
      />
      {actif && (
        <div className={styles.propositions}>
          {resultats.formations.length > 0 && <h4>Formations</h4>}
          {resultats.formations.map(f => (
            <button key={f.intitule} type="button" className={styles.proposition} onClick={() => choisir(() => naviguer('formations', { recherche: f.intitule }))}>
              <strong>{f.intitule}</strong>
              <span>{pluriel(f.nombre, 'session', 'sessions')}, {f.prochaine ? `prochaine le ${formaterDate(f.prochaine)}` : `dernière le ${formaterDate(f.derniere)}`}</span>
            </button>
          ))}
          {resultats.collaborateurs.length > 0 && <h4>Collaborateurs</h4>}
          {resultats.collaborateurs.map(c => (
            <button key={c.id} type="button" className={styles.proposition} onClick={() => choisir(() => naviguer('inscriptions', { recherche: c.nom }))}>
              <strong>{c.nom}</strong>
              <span>{c.direction}, {pluriel(etat.demandes.filter(d => d.collaborateurId === c.id).length, 'demande', 'demandes')}</span>
            </button>
          ))}
          {resultats.formations.length + resultats.collaborateurs.length === 0 && <p>Aucun résultat pour « {texte} ».</p>}
        </div>
      )}
    </div>
  );
};

export default RechercheGlobale;
