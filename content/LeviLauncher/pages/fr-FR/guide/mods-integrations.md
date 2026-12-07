# Mods & Intégrations

LeviLauncher prend en charge la gestion des Mods bien au-delà des fonctions d'un « lanceur de base ».

## Fonctionnalités actuellement disponibles

=== "Windows"

    - Importer des mods (`.mcmod`, `.zip` ou un seul `.dll`), des mondes, des packs et des paquets LeviMC avec le bouton **Importer des ressources**, par glisser-déposer ou en ouvrant un fichier avec LeviLauncher (voir [Importer des mods et des paquets](#import-mods-and-packages))
    - Activer ou désactiver les Mods installés
    - Supprimer les Mods devenus inutiles
    - Parcourir et récupérer des ressources sur CurseForge
    - Installer des paquets LeviMC (le format utilisé par [lip](https://github.com/LiteLDev/lip)) avec le gestionnaire de paquets intégré, compatible avec lip
    - Utiliser des chargeurs de Mods comme LeviLamina

    ::: warning Zone avancée
    La compatibilité des Mods, des chargeurs et des gestionnaires de paquets évolue souvent rapidement, surtout sur les versions Minecraft Preview (Aperçu). Considérez ces outils comme des fonctionnalités avancées et testez vos ajouts progressivement.
    :::

=== "Android"

    - Parcourir les pages **Mods LeviMC** et **Mods externes**, ainsi que le contenu CurseForge
    - Importer des mods sous forme de fichiers `.so`, de paquets de mods `.zip` ou de paquets `.levipack` / `.mcmod`
    - Installer des paquets LeviMC avec le gestionnaire de paquets intégré, compatible avec lip (**Gestion des paquets** dans les paramètres)
    - Ajouter des modules intégrés comme FPS Unlocker, FPS Display, CPS Display, Zoom et Auto Sprint
    - Charger des Mods natifs (bibliothèques `.so`) dans le jeu
    - Conserver chaque configuration moddée dans une version isolée

    Vous développez des Mods natifs ? Suivez le tutoriel [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/) (en anglais).

## Workflow recommandé pour les Mods

1. Partez d'une version isolée propre.
2. Vérifiez d'abord qu'elle démarre normalement sans Mods.
3. Ajoutez un seul Mod ou un petit groupe de modifications à la fois.
4. Testez le lancement après chaque modification.
5. Gardez toujours un moyen de sauvegarder vos mondes importants.

## Importer des mods et des paquets <Badge platform="windows" /> {#import-mods-and-packages}

Sur la page des mods et sur la page du contenu, le bouton **Importer des ressources** accepte n'importe quelle ressource : `.mcworld`, `.mcpack`, `.mcaddon`, `.mcmod`, `.zip`, `.toml`, `.dll` ou un dossier (**Choisir des fichiers…** ou **Choisir des dossiers…** dans le menu du bouton). Déposer des fichiers sur l'une de ces pages, ou ouvrir l'un de ces fichiers avec LeviLauncher, revient au même. Le sélecteur de fichiers affiche **Fichiers importables**, qui comprennent déjà `.zip` et `.dll` : vous n'avez plus besoin de **Tous les fichiers (\*.\*)**.

Un `.zip` ou un dossier est reconnu, dans cet ordre, comme un paquet LeviMC (`lip.toml` à sa racine), un mod (un `manifest.json` de mod), un monde (`level.dat`) ou des packs. Un paquet LeviMC est installé avec les paquets dont il a besoin, et un fichier de paquet `.toml` seul installe un paquet dont tous les fichiers sont téléchargés. Un paquet qui n'a qu'un `tooth.json` n'est plus importé.

L'import d'un `.dll` ouvre **Remplir le manifeste du mod DLL** : saisissez son **Nom** et sa **Version**, choisissez son **Type** (**Chargé par le launcher avant le démarrage du jeu** pour `preload-native`, ou **Chargé par LeviLamina** pour `native`) et, si vous le souhaitez, son **Auteur**. Un aperçu montre le `manifest.json` qui sera écrit.

## CurseForge <Badge platform="windows" />

**CurseForge**, sur la carte **Marché de ressources**, liste les mondes, add-ons, packs et skins Minecraft Bedrock de CurseForge, pour trouver du contenu sans quitter le lanceur.

Sur une instance GDK isolée, installer un fichier (depuis sa page CurseForge ou avec `curseforge install`) l'installe comme le paquet `curseforge.com/<id du projet>`, avec les fichiers dont il a besoin. Le gestionnaire de paquets le suit : il peut être mis à jour et désinstallé (voir **Tous les paquets** dans [Gestion du contenu](./content-management)), et installer un autre fichier du même projet le remplace. Un pack de comportements et un pack de ressources qu'un projet publie ensemble en deux fichiers s'installent ensemble comme un seul paquet. Sur les instances UWP et les instances sans isolation, ainsi que pour les packs de skins des jeux jusqu'à 1.26.0 et les mondes destinés à un profil de joueur qui n'est pas choisi automatiquement, le fichier est toujours téléchargé puis importé, sans suivi.

Un mod peut dépendre de `curseforge.com/<id du projet>`, et un lien `levilauncher://install/curseforge.com/<id>` ouvre la page CurseForge de ce projet dans le lanceur.

## Paquets LeviMC et LeviLamina <Badge platform="windows" />

LeviLauncher intègre un gestionnaire de paquets compatible avec [lip](https://github.com/LiteLDev/lip) : vous n'avez donc besoin d'installer ni lip ni le runtime .NET séparément. Il fonctionne comme lip : chaque version enregistre ses paquets dans `.lip/state.json`, et les métadonnées des paquets sont lues depuis leur `lip.toml` (les anciens paquets qui n'ont qu'un `tooth.json` restent pris en charge). Les versions contenant LeviLamina ou des paquets LIP installés avec un ancien lanceur (`tooth_lock.json`) sont migrées automatiquement dès la première opération sur les paquets. Lorsque **Utiliser des miroirs** est activé, le téléchargement des paquets depuis GitHub passe par le **Proxy GitHub** défini dans les [Paramètres](./settings-personalization) ; sinon, la connexion à GitHub est directe (en utilisant le proxy système, le cas échéant). Un proxy GitHub enregistré dans le lanceur (dans les paramètres, ou avec `LeviLauncher.exe config set github-proxy <URL>`) s'applique dans les deux cas ; le lanceur ne lit pas le `config.toml` propre à lip. Les paquets téléchargés sont mis en cache dans le dossier `Cache\Packages` du lanceur, et **Nettoyer le cache** le vide.

Depuis lip v0.40, chaque entrée de `lip.toml` et de `.lip/state.json` indique son environnement d'exécution à l'aide des clés `side` (`server` ou `client`) et `platform` (un identifiant de runtime .NET comme `win-x64`), là où lip v0.39 et les versions antérieures utilisaient `platform` et `runtime`. Tout fichier `.lip/state.json` utilisant les anciennes clés — qu'il ait été généré par lip v0.39 ou antérieur, ou par un ancien lanceur — est converti automatiquement avant l'opération suivante sur les paquets : `platform` devient `side` et `runtime` devient `platform`. Si lip ne parvient toujours pas à lire le fichier, il le rejette avec un message signalant ce changement : renommez alors `platform` en `side` et `runtime` en `platform`, ou réinstallez les paquets de cette version.

Cette intégration s'adresse avant tout aux utilisateurs avancés qui gèrent leurs installations via des paquets ou des chargeurs.

Bonnes pratiques :

- Partez toujours d'une version Release (officielle) stable
- Évitez de modifier plusieurs paramètres risqués en même temps
- Notez la combinaison de versions qui « fonctionnait correctement la dernière fois »

Pour installer LeviLamina sur une version client, suivez le tutoriel [Play with mods on Windows](https://levimc.org/tutorials/play/play-with-mods/) (en anglais).

### Page Marché de ressources

La page **Marché de ressources**, qu'ouvre **LeviMC** sur la carte **Marché de ressources**, répertorie les mods de [levimc.org](https://levimc.org/mods/) qui disposent d'une version client pour Windows x64 (une entrée avec `side = "client"` et `platform = "win-x64"`). Vous pouvez les rechercher par nom, ID, auteur, étiquette ou description ; les trier par pertinence, popularité, dernière mise à jour ou plus récents (première publication) ; et les filtrer par version du jeu, version de LeviLamina, étiquettes (les étiquettes recommandées, qui sont les catégories de mods de Modrinth comme Bibliothèque ou Économie, apparaissent en premier, et vous pouvez aussi exclure une étiquette), licence (une famille comme Permissive ou un ID SPDX), dépendances et auteur (**Plus de …** sur la page d'un mod). L'installation d'un mod sélectionne par ordre de priorité sa variante `client`, sa variante par défaut ou la première autre variante compatible avec le client ; la page du mod permet de choisir manuellement l'une de ces variantes. Sur levimc.org, le bouton **Install with LeviLauncher** de la page d'un mod est un lien `levilauncher://install/<mod id>[?version=<version>][&variant=<variant>]` : il ouvre le mod dans le lanceur en cours d'exécution (ou dans un nouveau), avec cette version et cette variante prêtes à installer. Rien n'est installé tant que vous n'avez pas choisi une instance et confirmé ; seules les instances dont la version du jeu est prise en charge par le mod sont listées (toutes, si aucune ne l'est). Si la version demande une autre version du jeu, le lanceur propose de créer une nouvelle instance pour elle. Les liens vers des mods absents du catalogue, vers des versions qui ne suivent pas SemVer ou pour d'autres actions sont refusés.

Chaque mod affiche ses téléchargements, sa popularité sous forme de nombre (calculée à partir des étoiles et des téléchargements, comme sur levimc.org) et depuis quand il a été mis à jour. Les mods de CurseForge ont leur propre page, **CurseForge** sur la même carte, et ne sont jamais mélangés à ceux-ci.

## Mods natifs <Badge platform="android" />

Les Mods natifs exécutent du code natif dans le processus du jeu. N'installez que des Mods issus de sources fiables, et testez-les d'abord dans une version isolée.

Pour créer les vôtres, suivez le tutoriel [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/) (en anglais).

## Si une erreur survient après avoir ajouté des Mods

- Désactivez d'abord le Mod le plus récent
- Comparez avec la configuration précédente qui fonctionnait
- Transférez ou sauvegardez vos mondes importants avant de poursuivre les tests
- Consultez ensuite la page [Mise à jour et résolution de problèmes](./update-troubleshooting)
