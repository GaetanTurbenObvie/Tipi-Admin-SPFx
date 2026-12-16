import { IEtatTipi } from '../modeles/types';

/**
 * Contrat d'accès aux données.
 *
 * L'interface ne connaît que ce contrat : pour brancher TIPI sur des listes SharePoint
 * ou une API, il suffit d'en fournir une autre implémentation et de la passer au
 * composant TipiAdmin. `enregistrer` reçoit l'état précédent afin qu'une implémentation
 * distante puisse n'envoyer que les éléments modifiés (les objets inchangés gardent la
 * même référence).
 */
export interface IDepotTipi {
  charger(): Promise<IEtatTipi>;
  enregistrer(etat: IEtatTipi, precedent: IEtatTipi): Promise<void>;
}
