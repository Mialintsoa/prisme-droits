# Prisme

Application web installable en français, anglais et espagnol. Prisme réunit des repères juridiques, des guides de sécurité, des contacts locaux et des cartes à montrer à une personne de confiance. Les choix restent en mémoire. Aucune fonctionnalité ne transmet de signalement.

## Construction

Python 3.10 ou ultérieur suffit pour produire les fichiers statiques.

```sh
python build.py
python -m http.server 3000 --bind 127.0.0.1 --directory public
```

Ouvrir http://127.0.0.1:3000 dans un navigateur moderne. Le mode hors ligne fonctionne sur une origine HTTPS ou en local. La copie des ressources est facultative. Son retrait se fait dans le menu d’installation. L’icône de l’application se retire séparément via le système.

## Validation

Les tests de navigateur utilisent Playwright pour Python et Chromium.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/check.py
```

Les tests démarrent un serveur temporaire en boucle locale avec les en-têtes de production. Ils vérifient les langues, les recherches, le changement de pays, les cartes, le plan, la sortie rapide, l’absence de stockage des choix, le chargement hors ligne et le retrait de la copie. Aucun appel téléphonique réel n’est passé.

## Maintenance

- Modifier les traductions dans `i18n`, les guides et références dans `src/rules.json`, les URL dans `src/sources.json` et `src/translated-links.json`, et les fiches dans `src/regions.json`. Les clés des territoires correspondent aux codes à deux lettres reconnus par Intl.DisplayNames.
- Vérifier chaque modification juridique et chaque numéro auprès d’une source fiable. La page « À propos et sources » contient les liens et la date du répertoire. Mettre cette date à jour après vérification. Les liens des fiches renvoient notamment à GOV.UK, ILGA World et Human Dignity Trust.
- Après chaque modification, relancer la construction et les tests, puis versionner les sources et le contenu de `public` ensemble. Le navigateur met à jour le service worker lorsque l’application revient en ligne.
- Sur Vercel, servir uniquement `public` avec le fichier `vercel.json` à la racine. Le répertoire public est précompilé et ne nécessite ni secret ni base de données. Ne jamais publier les répertoires de travail, les variables d’environnement ou des données de victimes.

## Limites

Le répertoire indique les protections disponibles selon les sources consultées. Il ne remplace pas une consultation juridique ou médicale. Les services externes nécessitent internet. L’hébergement, le navigateur et le système d’exploitation peuvent conserver des traces. Les contenus des outils ne sont pas envoyés au serveur. Une sortie rapide efface les choix affichés et montre une horloge. Elle ne supprime ni l’historique ni la copie hors ligne.

Les informations sur les urgences issues de GOV.UK sont diffusées sous [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/), © Crown copyright. La licence de DM Sans est incluse dans les ressources.
