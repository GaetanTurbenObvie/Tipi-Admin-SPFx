import * as React from 'react';

const HAUTEUR_MINIMALE = 420;
const MARGE_BASSE = 12;

/** Conteneur qui fait défiler la page : une zone interne dans SharePoint, sinon le document. */
const trouverDefilement = (element: HTMLElement): HTMLElement => {
  for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    const defilement = window.getComputedStyle(parent).overflowY;
    // Un conteneur plus haut que la fenêtre suit son contenu : ce n'est pas lui qui défile.
    if ((defilement === 'auto' || defilement === 'scroll') && parent.clientHeight <= window.innerHeight) {
      return parent;
    }
  }
  return document.documentElement;
};

/**
 * Hauteur à donner à l'application pour qu'elle descende jusqu'en bas de la partie visible de la page.
 * Ce que SharePoint affiche ensuite (« J'aime », vues, favoris) passe en dessous, au défilement.
 */
const calculerHauteur = (element: HTMLElement): number => {
  const page = trouverDefilement(element);
  const visible = page.clientHeight;
  const hautPage = page === document.documentElement ? 0 : page.getBoundingClientRect().top + page.clientTop;
  const dessus = element.getBoundingClientRect().top - hautPage + page.scrollTop;
  // Placée bas dans la page, la WebPart prend toute la hauteur visible une fois atteinte.
  const decalage = dessus > visible / 3 ? 0 : dessus;
  return Math.max(HAUTEUR_MINIMALE, Math.floor(visible - decalage - MARGE_BASSE));
};

/** Suit la hauteur disponible : fenêtre redimensionnée, en-tête du site affiché plus tard. */
export const useHauteurDisponible = (ref: React.RefObject<HTMLElement>): number => {
  const [hauteur, setHauteur] = React.useState(HAUTEUR_MINIMALE);

  React.useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return undefined;
    }
    const mesurer = (): void => setHauteur(calculerHauteur(element));
    mesurer();
    window.addEventListener('resize', mesurer);
    const page = trouverDefilement(element);
    const observateur = new ResizeObserver(() => window.requestAnimationFrame(mesurer));
    observateur.observe(page);
    Array.prototype.forEach.call(page.children, (enfant: Element) => observateur.observe(enfant));
    const minuterie = window.setTimeout(mesurer, 1500);
    return () => {
      window.removeEventListener('resize', mesurer);
      observateur.disconnect();
      window.clearTimeout(minuterie);
    };
  }, [ref]);

  return hauteur;
};
