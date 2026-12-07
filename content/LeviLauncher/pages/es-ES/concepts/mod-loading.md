# Cómo se cargan los mods

Minecraft Bedrock no admite mods de forma nativa: un mod es código nativo que un cargador inyecta en el proceso del juego al iniciarse. Esta página explica qué cargadores usa LeviLauncher, dónde se guardan los mods y cómo funciona cada método para añadirlos.

## Dónde están los mods <Badge platform="windows" />

Cada instancia tiene una carpeta `mods\` (consulta [Carpetas y archivos](../reference/files)). Cada mod ocupa una subcarpeta e incluye un archivo `manifest.json` que lo describe:

| Campo | Significado |
| --- | --- |
| `name` | El nombre del mod. |
| `entry` | El archivo que ejecuta el cargador, relativo a la carpeta del mod (un `.dll`). |
| `version` | La versión del mod. |
| `type` | Qué cargador lo ejecuta: `preload-native` para el cargador nativo de LeviLauncher; los mods para LeviLamina tienen sus propios tipos. |
| `author` | El autor (opcional). |

Los mods pertenecen a una instancia y no se ven afectados por el [aislamiento](./isolation), que solo se aplica a los datos de juego.

**Desactivar un mod** (en **Gestionar Mods** o con `LeviLauncher.exe mod disable`) renombra su `manifest.json` a `manifest.json.close`; activarlo restaura el nombre original. Los archivos del mod permanecen intactos, pero cualquier cargador que busque `manifest.json` ignorará el mod.

## Los dos cargadores <Badge platform="windows" />

### El cargador nativo de LeviLauncher

Al instalar o preparar una instancia, LeviLauncher coloca su cargador (`LeviLauncher.dll`) junto al ejecutable del juego y lo añade a su tabla de importaciones para que Windows lo cargue junto con el juego. Esto funciona en compilaciones x64, tanto GDK como UWP, y también es lo que permite el [aislamiento](./isolation).

Al iniciarse el juego, el cargador nativo recorre las carpetas de `mods\` por orden alfabético y carga el `entry` de cada mod cuyo `type` sea `preload-native`. Se omiten las carpetas sin `manifest.json` y los mods de otros tipos. Si la instancia cuenta con otro precargador (un `preloader.dll` junto al ejecutable del juego), el cargador nativo le delega toda la carga de mods. El cargador nativo requiere el runtime de Visual C++ (x64); LeviLauncher comprueba si está presente y ofrece instalarlo si falta.

### LeviLamina

[LeviLamina](https://levimc.org/LeviLamina/) es el cargador de mods de LeviMC. La mayoría de los mods del [Mercado](https://levimc.org/mods/) son para LeviLamina y requieren una versión de este compatible con la versión del juego de la instancia. LeviLauncher instala LeviLamina como un paquete mediante su gestor integrado en las instancias GDK de las versiones compatibles (usando el interruptor **Instalar LeviLamina** al instalar una versión, o desde la pestaña **Cargador** en **Configuración de instancia**).

## Cuatro formas de añadir un mod <Badge platform="windows" />

| Si añades | Qué hace LeviLauncher |
| --- | --- |
| Un mod del **Mercado de recursos** (o `mod install owner/repo`) | Lo instala como paquete con el gestor integrado, compatible con [lip](https://github.com/LiteLDev/lip): descarga la versión publicada para tu plataforma, instala sus dependencias y lo registra en el archivo `.lip\state.json` de la instancia. Si el mod requiere LeviLamina y no está instalado (o la versión instalada no es compatible), instala primero un LeviLamina compatible. Estos mods se pueden actualizar y desinstalar como paquetes. |
| Un paquete `.mcmod`, o un `.zip` o una carpeta con un `manifest.json` de mod | Lo extrae (o, si es una carpeta, lo copia) en una carpeta nueva dentro de `mods\`. |
| Un único `.dll` | Pide su manifiesto en un formulario (**Nombre**, **Versión**, **Tipo** y, opcionalmente, **Autor**) y coloca el `.dll` en una carpeta nueva dentro de `mods\` con ese `manifest.json`. Desde la línea de comandos (`import` o `mod import`), el nombre es por defecto el del archivo, el tipo `preload-native` y la versión `0.0.0`. |
| Un paquete LeviMC: un `.zip` o una carpeta con `lip.toml` en su raíz, o un archivo de paquete `.toml` | Lo instala como paquete, con los paquetes que necesita, igual que un mod del **Mercado de recursos**. Un archivo `.toml` por sí solo instala un paquete cuyos archivos se descargan todos. |

Un paquete indica su entorno de ejecución mediante los campos `side` (`client` o `server`) y `platform` (por ejemplo, `win-x64`), tanto en su `lip.toml` como en `.lip\state.json`. Para el cliente, LeviLauncher instala la variante `client` del mod si existe y, de lo contrario, la variante predeterminada. Consulta [Mods e integraciones](../guide/mods-integrations) para más detalles, incluida la migración de paquetes antiguos.

## Android <Badge platform="android" />

La versión para Android carga mods nativos: bibliotecas `.so` que se ejecutan en el proceso del juego. Puedes importarlos como archivos `.so`, paquetes de mods `.zip` o paquetes `.levipack` / `.mcmod`, o instalarlos desde las páginas **Mods de LeviMC** y **Mods externos**; los paquetes LeviMC los instala el gestor de paquetes integrado, compatible con lip. Usa versiones aisladas para las configuraciones con mods e instala únicamente mods de fuentes de confianza. Para crear uno, sigue el tutorial [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/) (en inglés).

## macOS <Badge platform="macos" />

En macOS, LeviLauncher ejecuta el juego de Windows (GDK) mediante Wine, y los mods funcionan como en Windows: el cargador nativo y LeviLamina cargan dentro de Wine los mods de la carpeta `mods\` de la instancia. LeviWineBridge, un mod que adapta el juego a macOS, se ofrece junto con LeviLamina al instalar una versión (**Instalar LeviWineBridge**) y en **Configuración de instancia → Cargador**. Las instancias UWP no están disponibles en macOS.

## Páginas relacionadas

- [Mods e integraciones](../guide/mods-integrations)
- [Instancias y versiones del juego](./instances)
- [Línea de comandos](../reference/command-line)
