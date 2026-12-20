# Prisme

Application web en français, anglais et espagnol. Les guides, les textes juridiques et le répertoire sont accessibles après validation du compte par le serveur. Deux entrées sont proposées, Membre et Administration. En cas de danger immédiat, l’écran de connexion rappelle de se mettre en sécurité et de joindre les secours locaux si possible.

## Accès

- La première connexion de l’administrateur impose le remplacement du mot de passe provisoire. La console permet de créer une invitation à usage unique valable sept jours et de suspendre un compte par pseudonyme. Les favoris des membres restent personnels.
- L’administrateur vérifie tout règlement en dehors du site avant d’envoyer une invitation en privé. Prisme ne traite pas les paiements. Les droits restent valides jusqu’à la suspension ou la suppression du compte.
- Un membre peut créer un compte sur invitation, enregistrer des guides, changer son mot de passe ou supprimer son compte. Les anciens comptes nécessitent aussi une invitation pour accéder au contenu.
- Conserver le code de récupération en lieu sûr. Un changement de mot de passe renouvelle le code et invalide la session précédente.
- Les sessions durent trente minutes. La sortie rapide retire la clé de session de cet onglet et affiche une horloge. Elle ne supprime ni l’historique ni les copies déjà téléchargées. La révocation côté serveur nécessite Internet. En cas de suspension, du contenu déjà chargé peut rester visible jusqu’à la fin de la session.

## Développement et validation

Utiliser Python 3.10 ou ultérieur, Node.js 24 et npm.

```sh
npm ci --ignore-scripts
python3 build.py
npm test
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/check.py
python3 tests/account.py
```

Les tests d’intégration utilisent un serveur local, des identifiants aléatoires et une base temporaire en mémoire. Ils couvrent la séparation des rôles, l’activation et la suspension, les trois langues, le répertoire, la sortie rapide et le cycle de vie du compte. Pour démarrer le serveur local, définir une valeur de test à usage local dans TEST_ADMIN puis utiliser `node tests/loopback.mjs`. Ne jamais utiliser de secret de production en local.

## Production

Le projet Vercel prisme-droits sert uniquement le répertoire public et la fonction api/account.mjs. La commande de construction exécute la génération Python et les tests Node. Le fichier server/content.json est créé à partir des sources i18n et src et doit rester hors de public. Les comptes utilisent un stockage Vercel Blob privé. Ne jamais versionner de secret ou de donnée personnelle. Configurer uniquement en production les variables suivantes.

- BLOB_READ_WRITE_TOKEN donne accès au stockage privé.
- PRISME_KEY est une valeur aléatoire de 32 octets encodée en 64 caractères hexadécimaux. Sa perte ou son changement sans migration rend les comptes inaccessibles.
- PRISME_ADMIN_SEED est le vérificateur initial scrypt au format sel.hexDigest avec sel hexadécimal de 16 octets et résultat hexadécimal de 32 octets, N 131072, r 8 et p 1. Il sert uniquement avant l’initialisation du profil administrateur. Le rôle est séparé de l’espace des pseudonymes publics.

Les données sont chiffrées côté serveur par AES-256-GCM. Les sessions sont liées à un cookie sécurisé HttpOnly SameSite Strict et une clé aléatoire propre à l’onglet. Les limites par adresse sont locales à chaque instance. Le blocage après cinq erreurs de mot de passe dure cinq minutes. Ne pas journaliser les identifiants, les requêtes, les en-têtes de session ni les codes d’invitation.

La copie statique Sites renvoie vers le domaine Vercel. Une connexion Internet est indispensable. L’ancien service worker retire son cache à sa prochaine mise à jour. Les copies anciennes non reconnectées, les téléchargements et l’historique d’un dépôt déjà public ne peuvent pas être rappelés.

## Maintenance du contenu

Modifier les traductions dans i18n, les guides et références dans src/rules.json, les URL dans src/sources.json et src/translated-links.json, et les fiches dans src/regions.json. Vérifier chaque numéro et modification juridique auprès d’une source fiable. Mettre la date du répertoire à jour après vérification. Relancer la construction et les tests avant de publier sur main.

Prisme ne remplace pas une consultation juridique ou médicale et ne transmet aucun signalement. Les informations sur les urgences issues de GOV.UK sont diffusées sous [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/), © Crown copyright. La licence de DM Sans est incluse dans les ressources.
