import { CLE_STOCKAGE, VERSION_DONNEES } from '../config/regles';
import { genererDonnees } from '../donnees/genererDonnees';
import { IEtatTipi } from '../modeles/types';
import { aujourdhui } from '../utilitaires/dates';
import { IDepotTipi } from './IDepotTipi';

/** Implémentation du POC : données fictives conservées dans le stockage local du navigateur. */
export class DepotLocal implements IDepotTipi {
  public async charger(): Promise<IEtatTipi> {
    try {
      const contenu = window.localStorage.getItem(CLE_STOCKAGE);
      const etat = contenu ? JSON.parse(contenu) as IEtatTipi : undefined;
      if (etat && etat.version === VERSION_DONNEES && Array.isArray(etat.demandes) && Array.isArray(etat.formations)) {
        return etat;
      }
    } catch {
      // Stockage bloqué ou contenu illisible : on repart des données initiales.
    }
    return genererDonnees(aujourdhui());
  }

  public async enregistrer(etat: IEtatTipi): Promise<void> {
    window.localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat));
  }
}
