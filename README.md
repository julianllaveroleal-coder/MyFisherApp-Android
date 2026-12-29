# My Fisher App — Android

Aplicación Android independiente en su propio repositorio, empaquetada con Capacitor.

## Generar la APK

1. Abre la pestaña **Actions**.
2. Selecciona **Build My Fisher App APK**.
3. Pulsa **Run workflow**.
4. Cuando termine correctamente, entra en la ejecución y descarga el artefacto **MyFisherApp-Android-APK**.

También se genera automáticamente una APK al hacer cambios en la rama `main`. Si se publica una etiqueta `v*`, la APK se adjunta a una GitHub Release.

## Contenido de la aplicación

El proyecto Android se genera durante la compilación. La versión web actual se descarga desde la dirección de producción de My Fisher App y se empaqueta dentro de la APK.

**Importante:** la APK es instalable como aplicación Android, pero las funciones que dependen de Supabase y de servicios remotos necesitan conexión a Internet.
