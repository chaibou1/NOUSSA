# Noussa TV — application IPTV pour LG webOS

Application IPTV native **webOS** (LG TV), livrée en `.ipk`, pilotable à la
télécommande. Elle lit **vos propres sources** (playlist M3U/M3U8 ou serveur
Xtream Codes) et comprend une **surcouche de traduction** (FR / EN / AR).

> Ce n'est **pas** une décompilation de l'APK Android. C'est une application
> webOS réécrite de zéro, en HTML/JS, sans aucune dépendance externe. Elle
> n'embarque aucun serveur ni certificat : vous renseignez votre source au
> premier lancement.

## Fonctionnalités

- **Sources** : URL de playlist `.m3u`/`.m3u8` **ou** Xtream Codes
  (serveur + identifiant + mot de passe).
- **Navigation télécommande** (D-pad) : catégories à gauche, grille des
  chaînes à droite, focus jaune bien visible.
- **Lecteur plein écran** : lecture HLS/TS via le lecteur `<video>` natif de
  webOS, bandeau d'info (OSD), changement de chaîne avec ▲/▼ ou CH+/CH−.
- **Traduction** : interface FR / EN / AR, avec sens de lecture
  **droite-à-gauche** automatique pour l'arabe. (Voir « Ajouter une langue ».)
- **Mémorisation** : la source et la langue sont enregistrées ; au prochain
  démarrage l'app charge directement les chaînes.

## Structure

```
webos-app/
├── appinfo.json        # métadonnées webOS (id, icônes, résolution…)
├── index.html          # écrans : splash / réglages / navigation / lecteur
├── css/style.css       # interface TV 1920×1080 (focus télécommande, RTL)
├── js/
│   ├── i18n.js         # surcouche de traduction (FR/EN/AR)
│   ├── store.js        # sauvegarde des réglages (localStorage)
│   ├── m3u.js          # parseur M3U/M3U8
│   ├── xtream.js       # client Xtream Codes
│   ├── spatial.js      # navigation directionnelle (D-pad)
│   └── app.js          # contrôleur principal
├── assets/             # icônes de l'app
├── package-ipk.sh      # script d'empaquetage .ipk
└── dist/               # .ipk généré
```

## Construire le `.ipk`

Les outils officiels LG (ares-cli) sont requis :

```bash
npm install -g @webos-tools/cli
cd webos-app
./package-ipk.sh
# -> dist/com.noussa.iptv_1.0.0_all.ipk
```

## Installer sur votre LG

1. Sur la TV, installez l'app **Developer Mode** depuis le LG Content Store,
   connectez-vous avec un compte développeur LG et activez le **Dev Mode**.
2. Depuis le PC, enregistrez la TV puis installez :

```bash
ares-setup-device            # ajouter la TV (IP + clé affichée par Dev Mode)
ares-install dist/com.noussa.iptv_1.0.0_all.ipk
ares-launch com.noussa.iptv
```

Ou directement : `./package-ipk.sh install`.

## Ajouter / modifier une langue

Tout est dans `js/i18n.js` :

1. Ajoutez une entrée dans `STRINGS` (copiez le bloc `fr` et traduisez les
   valeurs, en gardant les mêmes clés).
2. Pour une langue droite-à-gauche, ajoutez son code dans l'objet `RTL`.

Le sélecteur de langue de l'écran Réglages se met à jour tout seul.

### Traduction automatique du serveur (optionnel)

Les noms de catégories/chaînes viennent de votre source et ne sont pas
traduits. Pour les traduire à la volée, branchez un service de traduction
dans `applyData()` (`js/app.js`) avant l'affichage. À faire sur demande.

## Notes techniques

- webOS lit nativement HLS (`.m3u8`) et MPEG-TS via `<video>` ; aucun
  `hls.js` n'est embarqué. Si une source exotique ne passe pas, on pourra
  ajouter `hls.js` en repli.
- `usesCleartextTraffic` : les flux IPTV en `http://` fonctionnent (webOS
  l'autorise pour les apps installées).
- Aucune donnée ne quitte la TV en dehors des appels à votre propre source.
