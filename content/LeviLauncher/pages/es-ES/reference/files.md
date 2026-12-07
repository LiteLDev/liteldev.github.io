---
platforms: [windows, macos]
---
# Carpetas y archivos

Todos los archivos y carpetas que lee y escribe la versión para Windows de LeviLauncher, según la [última versión](https://github.com/LiteLDev/LeviLauncher/releases). El lanzador no escribe nada en la carpeta temporal del sistema (`%TEMP%`).

## Resumen

| Carpeta | Ubicación | Contiene |
| --- | --- | --- |
| Carpeta de configuración | `%APPDATA%\LeviLauncher\` | Solo `config.json`: ocupa poco y viaja con tu perfil de Windows |
| Carpeta local | `%LOCALAPPDATA%\LeviLauncher\` | Registros, la cuenta de Microsoft y los datos WebView2 de la ventana; también es la raíz de datos predeterminada |
| Raíz de datos | La carpeta local, salvo que elijas otra (**Raíz base** en **Configuración → Configuración básica**, o `config set data-root`) | `Instances\`, `Backups\`, `Cache\` |

```text
%APPDATA%\LeviLauncher\
  config.json                      la configuración del lanzador
%LOCALAPPDATA%\LeviLauncher\        la raíz de datos predeterminada
  Logs\startup.log                 el registro del lanzador, y antes startup.1.log … startup.4.log
  Accounts\                        la cuenta de Microsoft y los registros del dispositivo, cifrados para tu usuario de Windows
  WebView2\                        los datos de la ventana del lanzador
  storage-migration.json           el registro del traslado desde la estructura antigua (ver abajo)
<raíz de datos>\
  Instances\<instancia>\           una instancia (ver abajo)
  Backups\
    Worlds\<instancia>\<carpeta>_<mundo>\<mundo>_<yyyyMMdd-HHmmss>.mcworld
    Instances\<instancia>\<instancia>_<yyyyMMdd-HHmmss>.zip
  Cache\
    Installers\                    instaladores del juego, y los de Visual C++ y WebView2
    Updates\                       actualizaciones del lanzador; se borran una vez instaladas
    Downloads\                     archivos descargados para una importación; se limpian al iniciar tras 1 día
    Imports\                       archivos entregados para una importación; se limpian al iniciar tras 1 día
    Upgrades\                      guarda la nueva compilación y los archivos sustituidos mientras una instancia UWP cambia de versión; se borra después
    Packages\                      la caché de descargas del gestor de paquetes (archivos comprimidos y objetos git); Limpiar caché la vacía
    gdk-pending-versions.json
    gamertags.json                 los gamertags de los perfiles de jugador que ha visto el lanzador
```

Todo el contenido de `Cache\` se puede borrar sin perder nada. `LeviLauncher.exe cache clean` elimina la caché de paquetes, los archivos descargados para importaciones y las descargas sin terminar, mientras que `LeviLauncher.exe installer remove` elimina los instaladores del juego descargados. Cambiar la raíz de datos solo hace que el lanzador apunte a otra carpeta: las instancias, descargas y copias de seguridad existentes no se mueven.

## La carpeta de una instancia

```text
Instances\<instancia>\
  Minecraft.Windows.exe …          los archivos del juego de la compilación
  LeviLauncher.dll                 el cargador nativo de LeviLauncher (compilaciones x64)
  .levilauncher\                   el estado del lanzador en la instancia (oculto)
    instance.json                  nombre, versión del juego, canal, aislamiento y opciones de inicio
    icon.ico                       el icono de la instancia, generado a partir del LargeLogo.png del juego
    xbox-auth-key-v1               una marca de las instancias UWP para el inicio de sesión de Xbox
  .lip\                            el estado de los paquetes instalados en la instancia (formato de lip)
    overrides\                     los archivos de otros paquetes que un paquete sobrescribe; se restauran al desinstalarlo
  mods\                            los mods (ver Cómo se cargan los mods)
  Minecraft Bedrock\               los datos de juego, con el aislamiento activado (Preview: Minecraft Bedrock Preview)
```

Consulta [Aislamiento de instancias](../concepts/isolation) para ver las carpetas de datos de juego en instancias con y sin aislamiento, y [Cómo se cargan los mods](../concepts/mod-loading) para conocer la carpeta `mods\`.

## Fuera de las carpetas de LeviLauncher

| Ruta | Qué es |
| --- | --- |
| `Minecraft - <instancia>.lnk` en tu escritorio | El acceso directo de una instancia (**Crear acceso directo en el escritorio**, o `instance shortcut`). Abre el lanzador con `--launch=<instancia>`. Solo se crea en tu propio escritorio, nunca en el público. |
| `%APPDATA%\Minecraft Bedrock\`, `%APPDATA%\Minecraft Bedrock Preview\` | Los datos de juego compartidos de las instancias GDK sin aislamiento. |
| `%LOCALAPPDATA%\Packages\Microsoft.MinecraftUWP_8wekyb3d8bbwe\LocalState\` (Preview: `Microsoft.MinecraftWindowsBeta_8wekyb3d8bbwe`) | Los datos de juego compartidos de las instancias UWP sin aislamiento. |

## macOS <Badge platform="macos" />

La versión para macOS usa la misma estructura, en las carpetas que macOS ofrece a las aplicaciones:

| Carpeta | Ubicación |
| --- | --- |
| Carpeta de ajustes y carpeta local (también la raíz de datos predeterminada) | `~/Library/Application Support/LeviLauncher/` |
| Registros | `~/Library/Logs/LeviLauncher/` |
| Caché | `~/Library/Caches/LeviLauncher/` |

## Cómo se escriben los archivos

- Cada archivo se escribe primero en su carpeta de destino como `<nombre>.<aleatorio>.tmp` y luego se renombra al nombre definitivo, por lo que nunca queda un archivo a medio escribir. Las descargas sin terminar que admiten reanudación se guardan como `<nombre>.partial.tmp`.
- Los nombres que eliges (para instancias o mundos) se sanean según las reglas de Windows: se eliminan los caracteres `<>:"/\|?*`, así como los puntos y espacios finales, y se evitan nombres reservados como `CON` o `NUL`.
- Los archivos generados por el lanzador siguen el formato `<nombre>_<yyyyMMdd-HHmmss>.<extensión>`, por ejemplo `MyWorld_20261107-142301.mcworld`.

## La estructura antigua

Las versiones de LeviLauncher anteriores a la 1.1.0 guardaban todo en `%APPDATA%\<nombre del programa>\` (por ejemplo, `%APPDATA%\levilauncher.exe\`), que contenía las carpetas `versions\`, `backups\`, `installers\`, `updates\` y `logs\`, además de los archivos `config.json`, `user_gamertag_map.json` y `gdk_pending_versions.json`. Las instancias contenían `version.json` y `LargeLogo.ico`.

Al iniciarse por primera vez, LeviLauncher 1.1.0 o posterior migra estos datos una única vez a la nueva estructura sin borrar nada: los archivos que están en la misma unidad se mueven directamente, los que están en otra unidad se copian conservando el original y el antiguo `config.json` pasa a llamarse `config.migrated.json`. Si habías elegido una raíz de datos personalizada, se mantiene donde está. Si algo no se puede trasladar (por ejemplo, porque el juego se está ejecutando desde una instancia), se revierten todos los cambios y el lanzador sigue usando la estructura antigua hasta el siguiente inicio. El archivo `storage-migration.json` registra qué se trasladó y adónde; por último, los accesos directos del escritorio se actualizan con las nuevas ubicaciones.
