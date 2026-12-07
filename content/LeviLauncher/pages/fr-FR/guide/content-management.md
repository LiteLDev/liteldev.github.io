# Gestion du contenu

LeviLauncher permet de gérer le contenu propre à chaque version, ce qui s'avère particulièrement utile avec des environnements isolés.

## Types de contenu gérables dans le lanceur

=== "Windows"

    - Mondes
    - Packs de comportements
    - Packs de ressources
    - Packs de skins
    - Paquets (**Tous les paquets**)
    - Listes de serveurs
    - Captures d'écran

=== "Android"

    - mondes
    - packs de ressources
    - packs de comportements
    - packs de skins
    - outils de monde : sauvegarder et exporter un monde, le modifier, créer un monde plat personnalisé, afficher et exporter sa carte
    - données et sauvegardes du lanceur

## Pourquoi cette partie est-elle importante ?

Pour de nombreux joueurs, l'intérêt d'utiliser le lanceur au quotidien n'est pas tant d'« installer une version » que d'« organiser clairement les différents environnements ».

Par exemple :

- Une version dédiée aux mondes de survie en version originale
- Une version dédiée au test de packs de ressources
- Une version Minecraft Preview (Aperçu) conservant séparément ses captures d'écran et sa liste de serveurs

## Opérations courantes <Badge platform="windows" />

### Ouvrir la vue d'ensemble du contenu

Depuis la page **Lancer**, ouvrez **Gestion des ressources** pour consulter le nombre d'éléments et les raccourcis des mondes, packs de comportements, packs de ressources, packs de skins, de tous les paquets, des serveurs et des captures d'écran. Vous pouvez faire glisser ses entrées dans un autre ordre (ou en déplacer une avec Alt et les flèches) ; la page du contenu suit le même ordre.

### Importer du contenu

Utilisez le bouton **Importer des ressources** (**Choisir des fichiers…** ou **Choisir des dossiers…**), déposez des fichiers sur la page ou ouvrez un fichier avec LeviLauncher. Il accepte `.mcworld`, `.mcpack`, `.mcaddon`, `.mcmod`, `.zip`, `.toml`, `.dll` ou un dossier ; voir [Importer des mods et des paquets](./mods-integrations#import-mods-and-packages) pour savoir comment un `.zip` ou un dossier est reconnu.

### Paquets installés

**Tous les paquets**, une entrée de **Gestion des ressources**, liste les paquets installés dans l'instance (mods LeviMC, ainsi qu'add-ons, packs et mondes CurseForge) avec les mods, packs et mondes que chacun a installés. **Désinstaller le paquet** retire un paquet avec les mods et packs qu'il a installés ; les mondes qu'il a installés sont conservés, et vous pouvez les supprimer depuis la liste des mondes.

### Ouvrir le dossier réel

Pour vérifier ou nettoyer les fichiers manuellement, utilisez l'action « Ouvrir le répertoire » proposée par le lanceur.

### Utiliser l'isolation pour garder le contenu indépendant

Lorsqu'une version est isolée, son contenu est enregistré dans un espace de travail dédié, ce qui est idéal pour les tests et l'archivage.

## Importer, exporter et sauvegarder <Badge platform="android" />

La version Android permet d'importer des mondes, des packs de ressources, des packs de comportements et des packs de skins (fichiers `.mcworld`, `.mcpack` et `.mcaddon`), d'exporter des mondes et de créer des sauvegardes avant d'effectuer des modifications risquées.

- Les sauvegardes sont enregistrées à l'emplacement géré par le lanceur.
- Pour les mondes importants, conservez également une copie en dehors du stockage de l'application.

## Bonnes pratiques de gestion

- Ne mélangez pas les packs de ressources de test avec vos mondes principaux
- Sauvegardez toujours les mondes importants avant toute modification majeure
- Donnez des noms explicites à vos versions pour éviter toute confusion sur leur contenu

## À propos des captures d'écran et des serveurs <Badge platform="windows" />

Si vos versions ont des usages distincts, il est généralement plus clair de séparer aussi les captures d'écran et les listes de serveurs par version.

## Lectures associées

- [Gestion des versions](./version-management)
- [Outils pour les mondes](./world-tools)
- [Paramètres et personnalisation](./settings-personalization)
