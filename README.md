# ESS Learning – Batteries et stockage d’énergie

Guide interactif en français, organisé comme un logiciel pédagogique : un **sommaire en 10 modules** (M0 à M9) découpés en chapitres et en 111 fiches, à parcourir avec les flèches. Il propose aussi un **index alphabétique**, une **recherche**, un **historique**, **10 favoris**, un **configurateur** de parcours et des **QCM**. Il fonctionne hors ligne, sur PC comme sur mobile.

| Module | Contenu |
|---|---|
| M0 Fondamentaux | grandeurs, électrochimie, rendement, durée de vie, LCOS (calculateur) |
| M1 Technologies | comparateur, plomb, nickel, cathodes Li-ion, anodes, sodium-ion, solide, Li-S, zinc, NaS, flux, fer-air |
| M2 Autres stockages | carte puissance × durée, STEP, CAES/LAES, volants, gravitaire, CO₂, supercondensateurs, hydrogène, thermique |
| M3 Cellules et fabrication | formats, grandes cellules, procédé d’usine animé, matières, recyclage, normes |
| M4 Véhicules électriques | constructeur de pack, CTP/CTB, thermique, recharge rapide, standards, 800 V, V2G, marché |
| M5 BMS | fonctions, AFE, SoC/Kalman, SoH/SoP, équilibrage, protections, précharge, cartes SoP éditables, générations |
| M6 BESS utility-scale | applications, zoom cellule → centrale, DC/AC block, PCS, sécurité, vieillissement, dimensionnement, projet, O&M, économie, fréquence |
| M7 EMS et réseau | chaîne de pilotage, simulateur d’arbitrage, configuration, protocoles, grid-forming, marché français |
| M8 Marché et acteurs | chiffres 2025–2026, classements, profils (CATL, BYD, LGES, Tesla, Sungrow, Fluence, Huawei, Wärtsilä…), comparateur de produits, gigafactories |
| M9 SAFT (TotalEnergies) | histoire, organisation, stratégie, gamme Intensium Max → I-Shift → I-Flex, logiciels, références, différenciation, SWOT, ACC et tout-solide |

## Trois façons de l'ouvrir

| Méthode | Comment | Partage mobile |
|---|---|---|
| **Application Windows** | Double-clic sur `ESS-Learning.exe` : le cours s'ouvre dans ton navigateur. | Oui, sur le même Wi-Fi : bouton **« Ouvrir sur mobile »** → QR code |
| **Fichier simple** | Double-clic sur `docs/index.html` | Non |
| **Site web (GitHub Pages)** | `https://armandkoffi.github.io/ESS-training-app/` | Oui, partout : envoie le lien ou scanne le QR code |

Sur mobile, le menu du navigateur propose **« Ajouter à l'écran d'accueil »**. Le cours s'installe alors comme une application et reste disponible hors ligne.

### À la première ouverture de l'.exe

- **Windows SmartScreen** peut afficher « Windows a protégé votre ordinateur », parce que l'exécutable n'est pas signé. Clique sur *Informations complémentaires*, puis *Exécuter quand même*.
- **Pare-feu Windows** : autorise l'accès sur les **réseaux privés**. C'est ce qui permet aux téléphones du même Wi-Fi de se connecter.
- Pour arrêter l'application, ferme la fenêtre noire.

## Publier sur GitHub

Dépôt : **https://github.com/armandkoffi/ESS-training-app** · site : **https://armandkoffi.github.io/ESS-training-app/**

Double-clic sur **`publier_sur_github.bat`**. Le script utilise le Git déjà connecté sur ton PC : il initialise le dossier, s’aligne sur le dépôt et pousse les fichiers. Si GitHub CLI (`gh`) est installé, il active aussi GitHub Pages et publie l’`.exe` en *release*. Sinon, active Pages une seule fois : *Settings → Pages → Deploy from a branch → `main` / `/docs`*.

Relance le même script après chaque modification pour mettre le dépôt et le site à jour.

## Structure

```
docs/                    le site (aussi servi par GitHub Pages)
  index.html             interface (sommaire, outils, styles)
  app.js                 navigation, index, recherche, historique, favoris, configurateur, QCM
  content.js             contenu des fiches, données marché, glossaire, QCM, sources
  widgets.js             animations et simulateurs
  fonts/                 police Schibsted Grotesk (woff2)
  qrcode.js              générateur de QR code (MIT)
  manifest.webmanifest   installation mobile (PWA)
  sw.js                  cache hors ligne
  icons/
main.go                  serveur local embarqué dans l'exe (Go)
rsrc_windows_amd64.syso  icône et infos de version de l'exe
build/                   sources de l'icône
build_exe.bat            recompiler l'exe après modification
publier_sur_github.bat   créer le dépôt et le site
```

## Modifier le cours

1. Édite `docs/content.js` (fiches, glossaire, QCM) ou `docs/widgets.js` (animations).
2. Recompile l'exe avec `build_exe.bat` ([Go](https://go.dev/dl/) requis), car le site est embarqué dans l'exécutable.
3. Relance `publier_sur_github.bat` ou fais un `git commit` puis `git push`.

## Avertissements

Les simulateurs reposent sur des modèles simplifiés, à but pédagogique : ce ne sont pas des outils de dimensionnement. Les chiffres de marché proviennent de BloombergNEF (décembre 2026), Benchmark Mineral Intelligence, SNE Research, InfoLink, IHA et des fabricants cités. Toutes les sources sont listées dans l’onglet **Ressources** de l’application.

Composants tiers : voir `docs/LICENSES.txt`.
