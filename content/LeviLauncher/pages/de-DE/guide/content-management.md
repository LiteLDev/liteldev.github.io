# Inhaltsverwaltung

LeviLauncher verwaltet die Inhalte einzelner Minecraft-Versionen – besonders wirkungsvoll in Kombination mit isolierten Umgebungen.

## Im Launcher verwaltbare Inhaltstypen

=== "Windows"

    - Welten  
    - Verhaltenspakete  
    - Ressourcenpakete  
    - Skin-Pakete  
    - Pakete (**Alle Pakete**)  
    - Serverlisten  
    - Screenshots  

=== "Android"

    - Welten
    - Ressourcenpakete
    - Verhaltenspakete
    - Skin-Pakete
    - Weltwerkzeuge: eine Welt sichern und exportieren, bearbeiten, eine benutzerdefinierte flache Welt erstellen sowie ihre Karte ansehen und exportieren
    - Launcher-Daten und Backups

## Warum das wichtig ist

Viele Spieler nutzen einen Launcher langfristig nicht nur zum „Installieren einer Version“, sondern vor allem zum „klaren Trennen verschiedener Spielumgebungen“.

Beispiele:

- Eine Version ausschließlich für Vanilla-Überlebenswelten  
- Eine Version speziell zum Testen von Ressourcenpaketen  
- Eine separate Minecraft Preview-Version mit eigenen Screenshots und Serverlisten  

## Häufige Aktionen <Badge platform="windows" />

### Inhaltsübersicht öffnen

Öffne auf der Seite **Starten** die **Ressourcenverwaltung**, um Anzahl und Schnellzugriffe für Welten, Verhaltenspakete, Ressourcenpakete, Skin-Pakete, alle Pakete, Server und Screenshots zu sehen. Du kannst die Einträge in eine andere Reihenfolge ziehen (oder einen mit Alt und den Pfeiltasten verschieben); die Inhaltsseite verwendet dieselbe Reihenfolge.

### Inhalte importieren

Nutze die Schaltfläche **Ressourcen importieren** (**Dateien auswählen…** oder **Ordner auswählen…**), ziehe Dateien auf die Seite oder öffne eine Datei mit LeviLauncher. Angenommen werden `.mcworld`, `.mcpack`, `.mcaddon`, `.mcmod`, `.zip`, `.toml`, `.dll` oder ein Ordner; wie eine `.zip` oder ein Ordner erkannt wird, steht unter [Mods und Pakete importieren](./mods-integrations#import-mods-and-packages).

### Installierte Pakete

**Alle Pakete**, ein Eintrag unter **Ressourcenverwaltung**, listet die in der Instanz installierten Pakete (Ressourcen aus dem Ressourcenmarkt sowie CurseForge-Add-ons, -Pakete und -Welten) mit den Mods, Paketen und Welten, die jedes installiert hat. **Paket deinstallieren** entfernt ein Paket zusammen mit den Mods und Paketen, die es installiert hat; die Welten, die es installiert hat, bleiben erhalten und lassen sich in der Weltenliste löschen.

### Tatsächliche Ordner öffnen

Wenn du Dateien manuell prüfen oder aufräumen möchtest, kannst du die entsprechenden Ordner direkt aus dem Launcher heraus öffnen.

### Isolierung zur Inhaltsunabhängigkeit nutzen

Ist eine Version isoliert, liegen ihre Inhalte in einem eigenen Arbeitsverzeichnis – ideal zum Testen und für eine saubere Archivierung.

## Importieren, exportieren und sichern <Badge platform="android" />

Unter Android lassen sich Welten, Ressourcenpakete, Verhaltenspakete und Skin-Pakete importieren (`.mcworld`-, `.mcpack`- und `.mcaddon`-Dateien), Welten exportieren sowie vor riskanten Änderungen Backups anlegen.

- Backups werden im Backup-Verzeichnis des Launchers abgelegt.
- Bewahre von wichtigen Welten zusätzlich eine Kopie außerhalb des App-Speichers auf.

## Empfohlene Ordnungsgrundsätze

- Test-Ressourcenpakete nicht mit Hauptwelten mischen  
- Wichtige Welten vor größeren Änderungen sichern  
- Versionen eindeutig benennen, um Verwechslungen zu vermeiden  

## Hinweis zu Screenshots und Servern <Badge platform="windows" />

Wenn du verschiedene Versionen für unterschiedliche Zwecke nutzt, solltest du auch Screenshots und Serverlisten pro Version trennen – das hält alles übersichtlich.

## Weiterführende Themen

- [Versionsverwaltung](./version-management)  
- [Welt-Tools](./world-tools)  
- [Einstellungen und Personalisierung](./settings-personalization)
