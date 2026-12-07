# Mods & Integrationen

LeviLauncher unterstützt Mod-Arbeitsabläufe, die über einen „Basis-Launcher“ hinausgehen.

## Derzeit verfügbare Funktionen

=== "Windows"

    - Mods (`.mcmod`, `.zip` oder eine einzelne `.dll`), Welten, Pakete und LeviMC-Pakete mit der Schaltfläche **Ressourcen importieren**, per Drag-and-drop oder durch Öffnen einer Datei mit LeviLauncher importieren (siehe [Mods und Pakete importieren](#import-mods-and-packages))
    - Installierte Mods aktivieren oder deaktivieren
    - Nicht mehr benötigte Mods löschen
    - Auf CurseForge suchen und Pakete beziehen
    - LeviMC-Pakete (das Format, das [lip](https://github.com/LiteLDev/lip) verwendet) mit dem integrierten, lip-kompatiblen Paketmanager installieren
    - Loader-Workflows wie LeviLamina einbinden

    ::: warning Dies ist ein fortgeschrittener Bereich
    Die Kompatibilität von Mods, Loadern und Paket-Integrationen ändert sich oft schneller, insbesondere bei Minecraft Preview. Betrachte dies als fortgeschrittene Funktion und teste schrittweise.
    :::

=== "Android"

    - Die Seiten **LeviMC Mods** und **External Mods** sowie CurseForge-Inhalte durchsuchen
    - Mods als `.so`-Dateien, `.zip`-Mod-Pakete oder `.levipack`- / `.mcmod`-Pakete importieren
    - LeviMC-Pakete mit dem integrierten, lip-kompatiblen Paketmanager installieren (**Package Management** in den Einstellungen)
    - Integrierte Module wie FPS Unlocker, FPS Display, CPS Display, Zoom und Auto Sprint hinzufügen
    - Native Mods (`.so`-Bibliotheken) ins Spiel laden
    - Gemoddete Setups in isolierten Versionen halten

    Du entwickelst native Mods? Folge dem Tutorial [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/) (auf Englisch).

## Empfohlener Mod-Arbeitsablauf

1. Beginne mit einer sauberen, isolierten Version.
2. Stelle zunächst sicher, dass die Version ohne Mods normal startet.
3. Füge jeweils nur einen Mod oder eine kleine Gruppe von Änderungen hinzu.
4. Teste den Start nach jeder Änderung erneut.
5. Halte für wichtige Welten immer ein Backup bereit.

## Mods und Pakete importieren <Badge platform="windows" /> {#import-mods-and-packages}

Auf der Mods-Seite und der Inhaltsseite nimmt die Schaltfläche **Ressourcen importieren** jede Ressource an: `.mcworld`, `.mcpack`, `.mcaddon`, `.mcmod`, `.zip`, `.toml`, `.dll` oder einen Ordner (**Dateien auswählen…** oder **Ordner auswählen…** im Menü der Schaltfläche). Dateien auf eine der beiden Seiten zu ziehen oder eine solche Datei mit LeviLauncher zu öffnen, bewirkt dasselbe. Der Dateidialog zeigt **Importierbare Dateien**, die `.zip` und `.dll` bereits enthalten; **Alle Dateien (\*.\*)** brauchst du nicht mehr.

Eine `.zip` oder ein Ordner wird in dieser Reihenfolge erkannt als LeviMC-Paket (`lip.toml` im Stammverzeichnis), Mod (eine Mod-`manifest.json`), Welt (`level.dat`) oder Pakete. Ein LeviMC-Paket wird zusammen mit den Paketen installiert, die es braucht; eine `.toml`-Paketdatei allein installiert ein Paket, dessen Dateien alle heruntergeladen werden. Ein Paket, das nur eine `tooth.json` enthält, wird nicht mehr importiert.

Beim Import einer `.dll` öffnet sich **DLL-Mod-Manifest ausfüllen**: Gib **Name** und **Version** ein, wähle den **Typ** (**Wird vom Launcher vor dem Spielstart geladen** für `preload-native` oder **Wird von LeviLamina geladen** für `native`) und optional den **Autor**. Eine Vorschau zeigt die `manifest.json`, die geschrieben wird.

## CurseForge <Badge platform="windows" />

**CurseForge** auf der Karte **Ressourcenmarkt** listet die Minecraft-Bedrock-Welten, Add-ons, Pakete und Skins von CurseForge auf, sodass du Inhalte findest, ohne den Launcher zu verlassen.

Auf einer isolierten GDK-Instanz wird eine Datei (von ihrer CurseForge-Seite oder mit `curseforge install`) als Paket `curseforge.com/<Projekt-ID>` installiert, zusammen mit den Dateien, die sie benötigt. Der Paketmanager verfolgt es, sodass es aktualisiert und deinstalliert werden kann (siehe **Alle Pakete** unter [Inhaltsverwaltung](./content-management)); eine andere Datei desselben Projekts zu installieren, ersetzt es. Ein Verhaltenspaket und ein Ressourcenpaket, die ein Projekt zusammen als zwei Dateien veröffentlicht, werden zusammen als ein Paket installiert. Auf UWP-Instanzen und Instanzen ohne Isolierung sowie für Skin-Pakete für Spiele bis 1.26.0 und Welten für ein Spielerprofil, das nicht automatisch gewählt wird, wird die Datei weiterhin heruntergeladen und ohne Nachverfolgung importiert.

Eine Mod kann von `curseforge.com/<Projekt-ID>` abhängen, und ein Link `levilauncher://install/curseforge.com/<id>` öffnet die CurseForge-Seite dieses Projekts im Launcher.

## LeviMC-Pakete und LeviLamina <Badge platform="windows" />

LeviLauncher enthält einen integrierten Paketmanager, der mit [lip](https://github.com/LiteLDev/lip) kompatibel ist. Du musst also weder lip noch die .NET-Runtime separat installieren. Er arbeitet wie lip: Jede Version speichert ihre Pakete in `.lip/state.json`, und Pakete werden über ihre `lip.toml` eingelesen (ältere Pakete, die nur eine `tooth.json` enthalten, funktionieren weiterhin). Versionen, in denen LeviLamina oder LIP-Pakete mit einem älteren Launcher installiert wurden (`tooth_lock.json`), werden beim ersten Paketvorgang automatisch migriert. Ist **Mirror-Quellen verwenden** aktiviert, laufen Paket-Downloads von GitHub über den **GitHub-Proxy** aus den [Einstellungen](./settings-personalization); andernfalls greift der Launcher direkt auf GitHub zu (über den Systemproxy, falls einer eingerichtet ist). Ein im Launcher gespeicherter GitHub-Proxy (in den Einstellungen oder mit `LeviLauncher.exe config set github-proxy <URL>`) greift in beiden Fällen; die eigene `config.toml` von lip liest der Launcher nicht. Heruntergeladene Pakete werden im Ordner `Cache\Packages` des Launchers zwischengespeichert, und **Cache leeren** leert ihn.

Seit lip v0.40 gibt jeder Eintrag in `lip.toml` und `.lip/state.json` mit `side` (`server` oder `client`) und `platform` (eine .NET-Runtime-ID wie `win-x64`) an, wo er ausgeführt wird; in lip v0.39 und älter hießen diese Schlüssel noch `platform` und `runtime`. Eine `.lip/state.json` mit den alten Schlüsseln – erstellt von lip v0.39 oder älter bzw. von einem älteren Launcher – wird vor dem nächsten Paketvorgang automatisch umgewandelt: `platform` wird in `side` und `runtime` in `platform` umbenannt. Lässt sich eine Datei dennoch nicht von lip lesen, wird sie mit einem Hinweis auf die Änderung abgelehnt: Entweder `platform` in `side` und `runtime` in `platform` umbenennen oder die Pakete dieser Version neu installieren.

Diese Integrationen richten sich vor allem an fortgeschrittene Nutzer, die mit Paketmanagern oder Loadern arbeiten möchten.

Empfehlungen:

- Beginne mit einer stabilen Release-Version
- Ändere nicht mehrere fehleranfällige Faktoren gleichzeitig
- Notiere dir die „zuletzt funktionierende“ Versionskombination

Wie du LeviLamina zu einer Client-Version hinzufügst, zeigt das Tutorial [Play with mods on Windows](https://levimc.org/tutorials/play/play-with-mods/) (auf Englisch).

### Seite „Ressourcenmarkt“

Die Seite **Ressourcenmarkt**, die **LeviMC** auf der Karte **Ressourcenmarkt** öffnet, listet die Mods von [levimc.org](https://levimc.org/mods/), die einen Client-Build für Windows x64 haben (einen Eintrag mit `side = "client"` und `platform = "win-x64"`). Du kannst die Liste nach Name, ID, Autor, Tag oder Beschreibung durchsuchen und nach Relevanz, Beliebtheit, letzter Aktualisierung oder Neuheit (erste Veröffentlichung) sortieren. Außerdem lässt sie sich nach Spielversion, LeviLamina-Version, Tags (die empfohlenen Tags, die Mod-Kategorien von Modrinth wie Bibliothek oder Wirtschaft, stehen vorne; ein Tag lässt sich auch ausschließen), Lizenz (eine Familie wie Freizügig oder eine SPDX-ID), Abhängigkeiten und Autor (**Mehr von …** auf der Seite einer Mod) filtern. Beim Installieren wird die Variante `client` gewählt, andernfalls die Standardvariante und sonst die erste andere Variante mit einem Client-Build; auf der Seite einer Mod kannst du eine andere dieser Varianten auswählen. Die Schaltfläche **Install with LeviLauncher** auf der Seite einer Mod auf levimc.org ist ein `levilauncher://install/<mod id>[?version=<version>][&variant=<variant>]`-Link: Er öffnet die Mod im laufenden (oder einem neuen) Launcher, mit dieser Version und Variante zur Installation bereit. Installiert wird erst, wenn du eine Instanz auswählst und bestätigst; aufgeführt werden nur Instanzen, deren Spielversion die Mod unterstützt (alle, wenn keine passt). Braucht die Version eine andere Spielversion, bietet der Launcher an, dafür eine neue Instanz anzulegen. Links zu Mods, die nicht im Katalog sind, zu Versionen, die keine SemVer-Versionen sind, oder für andere Aktionen werden abgelehnt.

Jede Mod zeigt ihre Downloads, ihre Beliebtheit als Zahl (aus Sternen und Downloads berechnet, wie auf levimc.org) und wie lange ihre letzte Aktualisierung her ist. Mods von CurseForge stehen auf einer eigenen Seite, **CurseForge** auf derselben Karte, und werden nie mit diesen gemischt.

## Native Mods <Badge platform="android" />

Native Mods führen nativen Code im Spielprozess aus. Installiere nur Mods aus vertrauenswürdigen Quellen und teste sie zuerst in einer isolierten Version.

Wie du eigene erstellst, zeigt das Tutorial [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/) (auf Englisch).

## Wenn nach dem Hinzufügen von Mods Fehler auftreten

- Deaktiviere zuerst die zuletzt hinzugefügte Mod
- Vergleiche mit dem letzten funktionierenden Zustand
- Sichere oder verschiebe wichtige Welten vor weiteren Tests
- Lies dann weiter unter [Updates und Fehlerbehebung](./update-troubleshooting)
