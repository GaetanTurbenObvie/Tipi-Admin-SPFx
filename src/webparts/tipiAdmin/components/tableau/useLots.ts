import * as React from 'react';

/**
 * Affichage progressif d'une longue liste : un nouveau lot s'ajoute quand la sentinelle,
 * placée en fin de liste, approche de la zone visible.
 */
export const useLots = (total: number, taille: number, cle: string): { limite: number; sentinelle: React.RefObject<HTMLDivElement> } => {
  const [limite, setLimite] = React.useState(taille);
  const sentinelle = React.useRef<HTMLDivElement>(null);

  // Nouveau tri ou nouveaux filtres : on repart du premier lot.
  React.useEffect(() => { setLimite(taille); }, [cle, taille]);

  React.useEffect(() => {
    if (!sentinelle.current || limite >= total) {
      return undefined;
    }
    const observateur = new IntersectionObserver(entrees => {
      if (entrees.some(e => e.isIntersecting)) {
        setLimite(l => l + taille);
      }
    });
    observateur.observe(sentinelle.current);
    return () => observateur.disconnect();
  }, [limite, total, taille, cle]);

  return { limite, sentinelle };
};
