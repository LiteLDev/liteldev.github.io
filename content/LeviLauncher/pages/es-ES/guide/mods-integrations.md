# Mods e integraciones

LeviLauncher admite flujos de trabajo con Mods que van más allá de un "lanzador básico".

## Capacidades actuales

=== "Windows"

    - Importar mods (`.mcmod`, `.zip` o un único `.dll`), mundos, paquetes y paquetes LeviMC con el botón **Importar recursos**, arrastrando archivos o abriendo un archivo con LeviLauncher (consulta [Importar mods y paquetes](#import-mods-and-packages))
    - Activar o desactivar Mods instalados
    - Eliminar los Mods que ya no necesites
    - Explorar y obtener recursos de CurseForge
    - Instalar paquetes LeviMC (el formato que usa [lip](https://github.com/LiteLDev/lip)) con el gestor de paquetes integrado, compatible con lip
    - Trabajar con cargadores como LeviLamina

    ::: warning Esta es un área avanzada
    La compatibilidad de Mods, cargadores e integraciones de paquetes suele cambiar con más rapidez, sobre todo en la versión de vista previa (Preview) de Minecraft. Trátalo como una función avanzada y prueba cada cambio paso a paso.
    :::

=== "Android"

    - Explorar las páginas **Mods de LeviMC** y **Mods externos**, y el contenido de CurseForge
    - Importar mods como archivos `.so`, paquetes de mods `.zip` o paquetes `.levipack` / `.mcmod`
    - Instalar paquetes LeviMC con el gestor de paquetes integrado, compatible con lip (**Gestión de paquetes** en los ajustes)
    - Añadir módulos integrados como FPS Unlocker, FPS Display, CPS Display, Zoom y Auto Sprint
    - Cargar Mods nativos (bibliotecas `.so`) en el juego
    - Mantener configuraciones con Mods en versiones aisladas

    ¿Quieres crear Mods nativos? Sigue el tutorial [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/) (en inglés).

## Flujo de trabajo recomendado para Mods

1. Empieza con una versión aislada limpia.
2. Comprueba primero que esa versión inicie bien sin Mods.
3. Añade solo un Mod o un grupo pequeño de cambios cada vez.
4. Vuelve a probar el inicio tras cada cambio.
5. Mantén siempre una copia de seguridad de los mundos importantes.

## Importar mods y paquetes <Badge platform="windows" /> {#import-mods-and-packages}

En las páginas de Mods y de contenido, el botón **Importar recursos** acepta cualquier recurso: `.mcworld`, `.mcpack`, `.mcaddon`, `.mcmod`, `.zip`, `.toml`, `.dll` o una carpeta (**Elegir archivos…** o **Elegir carpetas…** en el menú del botón). Arrastrar archivos a cualquiera de las dos páginas, o abrir uno de estos archivos con LeviLauncher, hace lo mismo. El selector de archivos muestra **Archivos importables**, que ya incluyen `.zip` y `.dll`, así que ya no hace falta elegir **Todos los archivos (\*.\*)**.

Un `.zip` o una carpeta se interpreta, en este orden, como un paquete LeviMC (`lip.toml` en su raíz), un mod (un `manifest.json` de mod), un mundo (`level.dat`) o paquetes. Un paquete LeviMC se instala junto con los paquetes que necesita, y un archivo de paquete `.toml` por sí solo instala un paquete cuyos archivos se descargan todos. Un paquete que solo tiene un `tooth.json` ya no se importa.

Al importar un `.dll` se abre **Completa el manifiesto del mod DLL**: escribe su **Nombre** y su **Versión**, elige su **Tipo** (**Lo carga el launcher antes de iniciar el juego** para `preload-native`, o **Lo carga LeviLamina** para `native`) y, si quieres, su **Autor**. Una vista previa muestra el `manifest.json` que se escribirá.

## CurseForge <Badge platform="windows" />

**CurseForge**, en la tarjeta **Mercado de recursos**, muestra los mundos, complementos, paquetes y skins de Minecraft Bedrock de CurseForge, para que encuentres contenido sin salir del lanzador.

En una instancia GDK aislada, instalar un archivo (desde su página de CurseForge o con `curseforge install`) lo instala como el paquete `curseforge.com/<id del proyecto>`, junto con los archivos que requiere. El gestor de paquetes lo controla, así que se puede actualizar y desinstalar (consulta **Todos los paquetes** en [Gestión de contenido](./content-management)), e instalar otro archivo del mismo proyecto lo sustituye. Un paquete de comportamiento y un paquete de recursos que un proyecto publica juntos como dos archivos se instalan juntos como un solo paquete. En las instancias UWP y en las que no están aisladas, así como para los paquetes de skins de juegos hasta 1.26.0 y los mundos que van a un perfil de jugador que no se elige automáticamente, el archivo se descarga e importa sin seguimiento.

Un mod puede depender de `curseforge.com/<id del proyecto>`, y un enlace `levilauncher://install/curseforge.com/<id>` abre la página de CurseForge de ese proyecto en el lanzador.

## Paquetes LeviMC y LeviLamina <Badge platform="windows" />

LeviLauncher incluye un gestor de paquetes integrado compatible con [lip](https://github.com/LiteLDev/lip), por lo que no necesitas instalar lip ni el runtime de .NET por separado. Sigue el esquema de lip: cada versión registra sus paquetes en `.lip/state.json` y lee la información de cada paquete desde su `lip.toml` (los paquetes antiguos que solo tienen un `tooth.json` siguen funcionando). Las versiones que ya tengan LeviLamina o paquetes LIP instalados con un lanzador anterior (`tooth_lock.json`) se migran automáticamente en la primera operación de paquetes. Si activas **Usar servidores espejo**, las descargas desde GitHub pasan por el **Proxy de GitHub** configurado en [Ajustes](./settings-personalization); de lo contrario, se conectan directamente a GitHub (usando el proxy del sistema, si hay uno configurado). En ambos casos se aplica el proxy de GitHub guardado en el lanzador (en los ajustes o con `LeviLauncher.exe config set github-proxy <URL>`); el lanzador no lee el `config.toml` propio de lip. Los paquetes descargados se guardan en la carpeta `Cache\Packages` del lanzador, y **Limpiar caché** la vacía.

Desde lip v0.40, cada entrada de `lip.toml` y de `.lip/state.json` indica dónde se ejecuta mediante `side` (`server` o `client`) y `platform` (un identificador de runtime de .NET como `win-x64`); en lip v0.39 y versiones anteriores, estas claves se llamaban `platform` y `runtime`. Si un archivo `.lip/state.json` se generó con las claves antiguas (ya sea con lip v0.39 o anterior, o con un lanzador antiguo), se convierte automáticamente antes de la siguiente operación de paquetes: `platform` pasa a `side` y `runtime` a `platform`. Si lip sigue sin poder leer el archivo, lo rechazará con un mensaje que explica el cambio: renombra `platform` a `side` y `runtime` a `platform`, o reinstala los paquetes de esa versión.

Esta integración está pensada para usuarios avanzados que trabajan con paquetes o cargadores.

Buenas prácticas:

- Empieza siempre con una versión oficial (Release) estable
- No modifiques varios factores de alto riesgo a la vez
- Anota la última combinación de versiones que te funcionó ("por última vez")

Para añadir LeviLamina a una versión de cliente, sigue el tutorial [Play with mods on Windows](https://levimc.org/tutorials/play/play-with-mods/) (en inglés).

### Página Mercado de recursos

La página **Mercado de recursos**, que se abre con **LeviMC** en la tarjeta **Mercado de recursos**, muestra los mods de [levimc.org](https://levimc.org/mods/) que cuentan con una compilación para el cliente en Windows x64 (una entrada con `side = "client"` y `platform = "win-x64"`). Puedes buscarlos por nombre, ID, autor, etiqueta o descripción; ordenarlos por relevancia, popularidad, última actualización o más recientes (primera publicación); y filtrarlos por versión del juego, versión de LeviLamina, etiquetas (las recomendadas, que son las categorías de mods de Modrinth, como Biblioteca o Economía, aparecen primero, y también puedes excluir una etiqueta), licencia (una familia como Permisiva o un ID SPDX), dependencias y autor (**Más de …** en la página de un mod). Al instalar un mod se selecciona su variante `client`, o en su defecto la predeterminada, o si no la primera variante disponible con compilación para el cliente; desde la página del mod puedes elegir cualquiera de las demás. El botón **Install with LeviLauncher** de la página de un mod en levimc.org es un enlace `levilauncher://install/<mod id>[?version=<version>][&variant=<variant>]`: abre el mod en el lanzador en ejecución (o en uno nuevo) con esa versión y esa variante listas para instalar. No se instala nada hasta que eliges una instancia y confirmas; solo se muestran las instancias cuya versión del juego admite el mod (todas, si ninguna la admite). Si la versión necesita otra versión del juego, el lanzador ofrece crear una instancia nueva para ella. Se rechazan los enlaces a mods que no están en el catálogo, a versiones que no son SemVer o para otras acciones.

Cada mod muestra sus descargas, su popularidad como cifra (calculada a partir de estrellas y descargas, igual que en levimc.org) y hace cuánto se actualizó. Los mods de CurseForge están en su propia página, **CurseForge** en la misma tarjeta, y nunca se mezclan con estos.

## Mods nativos <Badge platform="android" />

Los mods nativos ejecutan código nativo en el proceso del juego. Instala solo mods de fuentes de confianza y pruébalos primero en una versión aislada.

Para crear los tuyos, sigue el tutorial [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/) (en inglés).

## Si aparecen errores tras añadir Mods

- Desactiva primero el mod más reciente
- Compara con el estado anterior en el que funcionaba correctamente
- Antes de seguir probando, transfiere los mundos importantes o haz una copia de seguridad
- Luego, consulta [Actualización y solución de problemas](./update-troubleshooting)
