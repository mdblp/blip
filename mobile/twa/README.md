# POC TWA Android (YourLoops)

Application Android qui ouvre `https://www-sandbox.dev.your-loops.com` en plein écran via Chrome
(Trusted Web Activity). Le code web n'est pas dans l'APK : il est chargé depuis le serveur.

Contexte et explications : [docs/mobile-app-options.md](../../docs/mobile-app-options.md).

## 0. Prérequis côté web (déjà dans cette branche)

- `branding/mobile/manifest.json` + icônes, copiés à la racine du build par webpack.
- `<link rel="manifest">` et `theme-color` dans `templates/index.html`.
- `manifest-src 'self'` dans la CSP (`server/cloudfront-gen-lambda.js`).

**Déployer la branche sur sandbox**, puis vérifier :
- https://www-sandbox.dev.your-loops.com/manifest.json
- https://www-sandbox.dev.your-loops.com/icon-512.png

## 1. Générer le projet Android (une seule fois)

Depuis la racine du repo :

```bash
cd mobile/twa
npx @bubblewrap/cli@1.28.0 init --manifest https://www-sandbox.dev.your-loops.com/manifest.json
```

Au premier lancement, Bubblewrap propose d'installer le **JDK 17** et le **SDK Android** : répondre **Yes** (environ 1 Go).

Réponses conseillées :

| Question | Réponse |
|---|---|
| Domain | `www-sandbox.dev.your-loops.com` |
| URL path | `/` |
| Application name / Short name | `YourLoops` |
| Application ID (package) | `com.diabeloop.yourloops.twa` |
| Display mode | `standalone` |
| Status bar color | `#00A3E2` |
| Splash screen color | `#FFFFFF` |
| Include support for Play Billing | No |
| Request geolocation permission | No |
| Key store location | `./android.keystore` (par défaut) |
| Key name | `android` (par défaut) |

Bubblewrap crée alors le projet Gradle, `twa-manifest.json` et la clé de signature `android.keystore`.

> ⚠️ `android.keystore` est ignoré par git. **Garde-le et note le mot de passe** : sans cette clé,
> impossible de publier une mise à jour de l'app.

## 2. Construire l'APK

```bash
npx @bubblewrap/cli@1.28.0 build
```

Résultat : `app-release-signed.apk` (pour installer sur un téléphone) et `app-release-bundle.aab` (pour le Play Store).

## 3. Tester sur un téléphone Android

1. Sur le téléphone : activer les **options développeur** et le **débogage USB**, puis le brancher.
   `adb devices` doit le lister.
2. Installer l'APK :
   ```bash
   adb install -r app-release-signed.apk
   ```
3. **Ignorer la vérification assetlinks** (sinon une barre d'adresse s'affiche, car sandbox ne déclare pas encore l'app) :
   - Dans Chrome sur le téléphone : `chrome://flags` → activer **Enable command line on non-rooted devices** → redémarrer Chrome.
   - Puis :
     ```bash
     adb shell "echo '_ --disable-digital-asset-link-verification-for-url=\"https://www-sandbox.dev.your-loops.com\"' > /data/local/tmp/chrome-command-line"
     ```
   - Fermer complètement Chrome (le retirer des apps récentes) et relancer l'app YourLoops.

### Ce qu'il faut vérifier
- [ ] L'app s'ouvre en plein écran, sans barre d'adresse.
- [ ] Login : la page Auth0 (`auth.sandbox.diabeloop.com`, autre domaine) s'affiche **avec** une barre en haut. C'est normal,
      on sort du domaine de confiance. Après le login, retour en plein écran.
- [ ] La session est conservée après fermeture et réouverture de l'app.
- [ ] Les graphes (daily, trends) restent utilisables sur un petit écran.
- [ ] L'export PDF se télécharge.
- [ ] Les liens externes (aide, support) s'ouvrent correctement.

## 4. Changer d'environnement

Il y a deux « manifests », et **un seul dépend de l'environnement**.

### Le manifest web (`branding/mobile/manifest.json`) : rien à faire
Il ne contient que des chemins relatifs (`"start_url": "/"`, `"src": "/icon-512.png"`).
Le même fichier marche sur tous les environnements, à condition que la branche y soit déployée :
`https://<domaine>/manifest.json`.

### Le manifest de l'app (`mobile/twa/twa-manifest.json`) : il contient le domaine
Créé par `bubblewrap init`, il a l'URL du site écrite « en dur » à plusieurs endroits.

**Option 1 : modifier le fichier existant (conseillé pour le POC)**

Remplacer le domaine partout dans `twa-manifest.json`, avec un rechercher-remplacer. Exemple pour preview :

```json
"host": "www.preview.your-loops.dev",
"iconUrl": "https://www.preview.your-loops.dev/icon-512.png",
"maskableIconUrl": "https://www.preview.your-loops.dev/icon-maskable-512.png",
"webManifestUrl": "https://www.preview.your-loops.dev/manifest.json",
"fullScopeUrl": "https://www.preview.your-loops.dev/",
```

Puis régénérer le projet Android (la clé de signature est conservée) et reconstruire :

```bash
cd mobile/twa
npx @bubblewrap/cli@1.28.0 update
npx @bubblewrap/cli@1.28.0 build
```

**Option 2 : un dossier par environnement (pour en garder plusieurs)**

```bash
mkdir -p mobile/twa-preview && cd mobile/twa-preview
npx @bubblewrap/cli@1.28.0 init --manifest https://www.preview.your-loops.dev/manifest.json
```

> 💡 Donner un **identifiant d'app différent par environnement** (ex. `com.diabeloop.yourloops.twa.preview`).
> Sinon, installer l'app preview **remplace** l'app sandbox sur le téléphone : Android identifie
> une app par son identifiant. Avec deux identifiants, les deux cohabitent.

### Ce qui change aussi à chaque environnement
- **Le flag Chrome** de test (étape 3) : mettre la nouvelle URL dans la commande `adb shell "echo '_ --disable-digital-asset-link-verification-for-url=...'"`.
- **`assetlinks.json`** : pour un vrai test sans le flag, il faut une entrée dans le fichier de **cet**
  environnement, côté ops. Chaque domaine a son propre fichier (voir section 5).

## 5. Pour aller plus loin (hors POC)

**Vraie vérification, sans le flag Chrome** : ajouter une entrée au fichier `/.well-known/assetlinks.json`
de l'environnement. Ce fichier est fourni par les ops dans le dossier `public/mobile-apps/` monté au déploiement.
Il faut **ajouter** l'entrée, sans remplacer celles qui existent déjà (deeplinks d'autres apps) :

```json
{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.diabeloop.yourloops.twa",
    "sha256_cert_fingerprints": ["<empreinte SHA-256>"]
  }
}
```

L'empreinte s'obtient avec `npx @bubblewrap/cli@1.28.0 fingerprint list`. Sur le Play Store, utiliser
l'empreinte de **Play App Signing**, affichée dans la Play Console.

**Mettre à jour l'app** après une modification de `twa-manifest.json` (couleurs, nom, icônes) :

```bash
npx @bubblewrap/cli@1.28.0 update
npx @bubblewrap/cli@1.28.0 build
```

Les changements du site web n'ont **pas** besoin d'une nouvelle version de l'APK.
