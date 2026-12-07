# Gestión de contenido

LeviLauncher permite gestionar el contenido asociado a cada versión, lo que resulta especialmente útil al usar entornos aislados.

## Tipos de contenido gestionables en el lanzador

=== "Windows"

    - Mundos
    - Paquetes de comportamiento
    - Paquetes de recursos
    - Paquetes de skins
    - Paquetes instalados (**Todos los paquetes**)
    - Listas de servidores
    - Capturas de pantalla

=== "Android"

    - Mundos
    - Paquetes de recursos
    - Paquetes de comportamiento
    - Paquetes de skins
    - Herramientas para mundos: copia de seguridad y exportación, edición, creación de un mundo plano personalizado, y consulta y exportación de su mapa
    - Datos y copias de seguridad del lanzador

## Por qué es importante esta sección

Para muchos jugadores, el verdadero motivo para usar el lanzador a largo plazo no es "instalar una versión", sino "organizar claramente los distintos entornos".

Por ejemplo:

- Una versión dedicada exclusivamente a mundos de supervivencia sin modificaciones
- Una versión dedicada exclusivamente a probar paquetes de recursos
- Una versión preliminar (Preview) de Minecraft que guarde sus propias capturas de pantalla y listas de servidores

## Operaciones comunes <Badge platform="windows" />

### Abrir la vista general del contenido

Abre **Gestión de recursos** desde la página **Iniciar** para ver la cantidad de elementos y los accesos directos de mundos, paquetes de comportamiento, paquetes de recursos, paquetes de skins, todos los paquetes, servidores y capturas de pantalla. Puedes arrastrar sus entradas para cambiar el orden (o mover una con Alt y las flechas); la página de contenido usa el mismo orden.

### Importar contenido

Usa el botón **Importar recursos** (**Elegir archivos…** o **Elegir carpetas…**), arrastra archivos a la página o abre un archivo con LeviLauncher. Acepta `.mcworld`, `.mcpack`, `.mcaddon`, `.mcmod`, `.zip`, `.toml`, `.dll` o una carpeta; consulta [Importar mods y paquetes](./mods-integrations#import-mods-and-packages) para saber cómo se reconoce un `.zip` o una carpeta.

### Paquetes instalados

**Todos los paquetes**, una entrada de **Gestión de recursos**, muestra los paquetes instalados en la instancia (mods de LeviMC y complementos, paquetes y mundos de CurseForge) con los mods, paquetes y mundos que instaló cada uno. **Desinstalar paquete** quita un paquete junto con los mods y paquetes que instaló; los mundos que instaló se conservan, y puedes eliminarlos desde la lista de mundos.

### Abrir la carpeta real

Si necesitas revisar o limpiar archivos manualmente, puedes abrir el directorio directamente desde el lanzador.

### Mantener el contenido independiente con aislamiento

Cuando una versión tiene el aislamiento activado, su contenido se guarda en un espacio de trabajo independiente, lo que resulta ideal para hacer pruebas y organizar archivos.

## Importar, exportar y hacer copias de seguridad <Badge platform="android" />

En la versión para Android puedes importar mundos, paquetes de recursos, paquetes de comportamiento y paquetes de skins (archivos `.mcworld`, `.mcpack` y `.mcaddon`), exportar mundos y crear copias de seguridad antes de hacer cambios arriesgados.

- Las copias de seguridad se guardan en el directorio gestionado por el lanzador.
- Para los mundos importantes, guarda una copia adicional fuera del almacenamiento de la aplicación.

## Hábitos recomendados de organización

- No mezcles paquetes de recursos de prueba con tus mundos principales
- Haz una copia de seguridad de los mundos importantes antes de aplicar cambios significativos
- Asigna nombres claros a las versiones para saber siempre a cuál pertenece cada contenido

## Sobre capturas de pantalla y servidores <Badge platform="windows" />

Si usas distintas versiones para fines diferentes, suele ser más práctico separar también las capturas de pantalla y las listas de servidores en cada versión.

## Lecturas relacionadas

- [Gestión de versiones](./version-management)
- [Herramientas para mundos](./world-tools)
- [Configuración y personalización](./settings-personalization)
