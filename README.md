# TIPI, administration des formations (POC)

Composant WebPart SharePoint Framework présentant une refonte de l'interface d'administration TIPI :
tableau de bord, formations, inscriptions, approbations groupées, communications et historique.

C'est une démonstration : les données sont fictives, conservées dans le navigateur (localStorage),
et aucun email n'est envoyé. Aucun appel à SharePoint, Microsoft Graph ou Power Automate n'est effectué.

## Prérequis

- Node.js 22.14 ou supérieur, 24 ou 26 (voir `engines` dans `package.json`)
- SharePoint Framework 1.24.2, React 18, Fluent UI 9

## Commandes

| Commande | Effet |
| --- | --- |
| `npm install` | Installe les dépendances |
| `npm start` | Lance le serveur local et ouvre le workbench défini dans `config/serve.json` |
| `npm run build` | Vérifie, compile et produit `sharepoint/solution/tipi-admin.sppkg` |

## Repartir des données initiales

Les actions réalisées sont conservées dans le navigateur. Pour repartir de zéro, ouvrez la page dans une
fenêtre de navigation privée ou supprimez la clé `tipi-admin-poc` du stockage local. Les dates des sessions
sont alors recalculées par rapport au jour même.

## Organisation du code (`src/webparts/tipiAdmin`)

| Dossier | Contenu |
| --- | --- |
| `modeles` | Types et libellés des statuts |
| `config/regles.ts` | Seuils de remplissage, taille des lots de lignes, clé de stockage |
| `donnees` | Données reprises du fichier Excel de démonstration et génération du jeu fictif |
| `services` | Contrat d'accès aux données `IDepotTipi`, version locale et opérations métier |
| `etat` | État partagé entre les pages |
| `templates` | Modèles d'email et rendu HTML |
| `theme` | Couleurs TIPI et thème Fluent UI |
| `components` | Interface, rangée par domaine |

## Brancher de vraies données

Créez une classe qui implémente `IDepotTipi` (listes SharePoint ou API), puis remplacez `DepotLocal`
dans `TipiAdminWebPart.ts`. Les pages n'ont pas à changer.
