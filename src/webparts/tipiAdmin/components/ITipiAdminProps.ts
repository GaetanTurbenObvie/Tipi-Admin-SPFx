import { IDepotTipi } from '../services/IDepotTipi';

export interface ITipiAdminProps {
  /** Nom affiché et utilisé comme auteur des actions simulées. */
  userDisplayName: string;
  /** Photo de profil ; absente, les initiales sont affichées. */
  userPhotoUrl?: string;
  /** Source de données ; remplaçable par une implémentation SharePoint ou API. */
  depot: IDepotTipi;
}
