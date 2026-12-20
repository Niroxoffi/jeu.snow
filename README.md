# SÉRAC · Freeride
[Version privée jouable](https://serac-freeride.offinicoco.chatgpt.site)

Descente originale de 1 248 m en six sections. Les objets, textures, sons et décors sont générés dans le navigateur. Les deux planches fournies sous reference/ servent uniquement à la comparaison, hors build.

## Jouer
Entrée passe le survol. Tourner avec les flèches ou Q/D ou A/D. Freiner avec ↓, pomper avec ↑ dans les creux. Maintenir puis relâcher Espace pour sauter. En vol, tourner pour un spin, F pour un flip, G pour un grab. Aligner la planche avant de toucher la neige. Échap suspend la partie, R replace le rider à la même distance. Entrée relance la descente. F3 affiche les diagnostics. Le menu ⚙ règle la qualité et la résolution. Pour tourner en l’air après une bosse automatique, recentrer la commande avant de lancer une rotation.
Sur écran tactile, privilégier le paysage. Glisser sur le disque pour diriger, freiner ou pomper. Manette standard avec stick gauche, A pour sauter, B pour le flip, X pour le grab et Y pour pomper.

## Développer
Node 24 et npm ci puis npm run dev. WebGL2 requis. npm run build produit dist/ à héberger à la racine ou en sous-dossier. Le workflow conserve le build et déploie si Pages est activé avec GitHub Actions dans les paramètres du dépôt.

Avec Chrome installé, node check.mjs 14 teste le survol, la pause, le saut, une descente accélérée et les contrôles tactiles simulés. Captures dans .qa/. node check.mjs 23 compare quatre scènes mises en pose, contrôle les contacts et exporte une capture native 4K. Après le build, node offline.mjs génère dist/Serac.html et vérifie le départ réseau coupé.

