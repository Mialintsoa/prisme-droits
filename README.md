# Prisme

Application web installable en français, anglais et espagnol. Prisme réunit des repères juridiques, des guides de sécurité, des contacts locaux et des cartes à montrer à une personne de confiance. Le pays, les recherches et le plan restent en mémoire dans l’onglet. Les favoris sont enregistrés uniquement à la demande dans un compte facultatif. Aucune fonctionnalité ne transmet de signalement.

## Construction

Python 3.10 ou ultérieur suffit pour produire les fichiers statiques.

```sh
python build.py
python -m http.server 3000 --bind 127.0.0.1 --directory public
```

Ouvrir http://127.0.0.1:3000 dans un navigateur moderne. Le mode hors ligne fonctionne sur une origine HTTPS ou en local. La copie des ressources est facultative. Son retrait se fait dans le menu d’installation. L’icône de l’application se retire séparément via le système.

## Connexion facultative

Les guides et les contacts restent accessibles sans compte. Le bouton de connexion des copies statiques renvoie au domaine officiel. L’API Node.js gère le pseudonyme, le mot de passe, une session de 30 minutes, les favoris et un code de récupération à usage unique. En cas de perte du mot de passe et du code, il est impossible de récupérer le compte. Un changement de mot de passe remplace le code et invalide la session précédente. La suppression exige le mot de passe actuel.

Pour tester en local avec une base vide et temporaire, utiliser Node.js 24 et npm puis ouvrir l’adresse indiquée par la commande suivante.

```sh
npm ci --ignore-scripts
node tests/loopback.mjs
```

Le serveur de test utilise une clé aléatoire en mémoire et ne se connecte pas au service de production. Le serveur statique Python seul ne prend pas en charge les comptes.

## Validation

Les tests de navigateur utilisent Playwright pour Python et Chromium.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/check.py
npm test
python tests/account.py
```

Les tests démarrent un serveur temporaire en boucle locale avec les en-têtes de production. Ils vérifient les langues, les recherches, le changement de pays, les cartes, le plan, la sortie rapide, l’absence de stockage des choix, le chargement hors ligne et le retrait de la copie. Aucun appel téléphonique réel n’est passé.

## Maintenance

- Modifier les traductions dans `i18n`, les guides et références dans `src/rules.json`, les URL dans `src/sources.json` et `src/translated-links.json`, et les fiches dans `src/regions.json`. Les clés des territoires correspondent aux codes à deux lettres reconnus par Intl.DisplayNames.
- Vérifier chaque modification juridique et chaque numéro auprès d’une source fiable. La page « À propos et sources » contient les liens et la date du répertoire. Mettre cette date à jour après vérification. Les liens des fiches renvoient notamment à GOV.UK, ILGA World et Human Dignity Trust.
- Après chaque modification, relancer la construction et les tests, puis versionner les sources et le contenu de `public` ensemble. Le navigateur met à jour le service worker lorsque l’application revient en ligne.
- Sur Vercel, déployer `public`, `api/account.mjs`, `package.json`, `package-lock.json` et `vercel.json`. Installer les dépendances npm. Utiliser un stockage Vercel Blob **privé**, avec `BLOB_READ_WRITE_TOKEN` et une variable sensible `PRISME_KEY` de 32 octets aléatoires encodés en 64 caractères hexadécimaux. Réserver ces deux variables à la production, hors du dépôt. Une perte ou un remplacement de la clé sans migration rend les comptes inaccessibles. Si le domaine change, ajuster les origines dans `src/account.js` et `api/account.mjs`.
- Les comptes sont chiffrés côté serveur avec AES-256-GCM. Les mots de passe utilisent scrypt avec un sel aléatoire. Les écritures et suppressions utilisent les ETag des objets privés. La connexion nécessite à la fois un cookie sécurisé HttpOnly SameSite Strict et une valeur aléatoire propre à l’onglet. Le service worker ignore les appels à l’API.
- Le blocage après cinq erreurs de mot de passe dure cinq minutes. La limite par adresse du client est locale à chaque instance du serveur. Surveiller les volumes d’inscriptions et les coûts de stockage, et adapter les protections de la plateforme si nécessaire. Ne pas collecter les corps de requête, cookies ou en-têtes de session dans des outils de diagnostic.

## Limites

Le répertoire indique les protections disponibles selon les sources consultées. Il ne remplace pas une consultation juridique ou médicale. Les services externes nécessitent internet. L’hébergement, le navigateur et le système d’exploitation peuvent conserver des traces. Une sortie rapide efface les choix affichés, retire la clé de session de cet onglet et montre une horloge. La révocation sur le serveur dépend de la connexion réseau. Les favoris déjà enregistrés restent sur le compte. Elle ne supprime ni l’historique ni la copie hors ligne.

Les informations sur les urgences issues de GOV.UK sont diffusées sous [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/), © Crown copyright. La licence de DM Sans est incluse dans les ressources.
