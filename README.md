# Portfolio de Alexis Sánchez Leal

Abre `index.html` con doble clic. Conserva la carpeta del proyecto completa. Al abrir el archivo localmente, el navegador usa `local/portfolio.js`, que incluye Three.js y los modelos 3D.

GitHub Pages sirve directamente los archivos de la raíz. La página usa `js/scene-worker.js`, que incluye Three.js y dibuja en un OffscreenCanvas. Si el navegador no admite este modo, la escena se ejecuta en el hilo principal y carga Three.js 0.169.0 desde jsDelivr.

Las imágenes WebP de `assets/` muestran el primer fotograma mientras se prepara la escena. La marca `diorama-ready` en la pestaña Rendimiento del navegador indica cuándo la GPU ha terminado el primer fotograma interactivo. Las fuentes Fredoka y Nunito Sans se sirven desde la misma carpeta, con sus licencias.

## Contenido

- `data/en.js` y `data/es.js` contienen los textos de la página y de los objetos interactivos.
- `data/profile.js` contiene las herramientas, la experiencia y los estudios.
- `js/content.js` genera las secciones que comparten el navegador y la versión estática.
- `styles/` contiene los estilos generales y las adaptaciones para pantallas pequeñas y movimiento reducido.
- `js/scene/` contiene los modelos, la iluminación, las interacciones y las animaciones del diorama.

Para desarrollar, instala las dependencias con `npm ci`. Después de editar el contenido, los scripts o los modelos, ejecuta `npm run static` e incluye los cambios generados en `index.html`, `js/scene-worker.js` y `local/portfolio.js`. Si cambia el aspecto de la habitación, actualiza también sus tres capturas.

## Pruebas

Con Node.js 22 o posterior, ejecuta `npm test` para comprobar los idiomas, los enlaces, los recursos de los modelos y la sincronización del HTML.

Para las pruebas de navegador, ejecuta una vez `npm ci` y `npx playwright install chromium`. Después, usa `npm run test:browser`. Las pruebas sirven Three.js desde las dependencias locales y omiten las fuentes externas. Simulan escritorio y móvil, gestos táctiles, navegación por teclado y fallos de carga.
