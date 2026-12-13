# Portfolio de Alexis Sánchez Leal

Abre `index.html` con doble clic. Conserva la carpeta del proyecto completa. Al abrir el archivo localmente, el navegador usa `local/portfolio.js`, que incluye Three.js y los modelos 3D. Si no hay conexión, se usan las fuentes del sistema.

GitHub Pages sirve directamente los archivos de la raíz. Por HTTP o HTTPS, el navegador utiliza los módulos de `js/` y carga Three.js 0.169.0 desde jsDelivr. El paquete local solo se descarga al abrir el archivo directamente.

## Contenido

- `data/en.js` y `data/es.js` contienen los textos de la página y de los objetos interactivos.
- `data/profile.js` contiene las herramientas, la experiencia y los estudios.
- `js/content.js` genera las secciones que comparten el navegador y la versión estática.
- `styles/` contiene los estilos generales y las adaptaciones para pantallas pequeñas y movimiento reducido.
- `js/scene/` contiene los modelos, la iluminación, las interacciones y las animaciones del diorama.

Para desarrollar, instala las dependencias con `npm ci`. Después de editar el contenido, los scripts o los modelos, ejecuta `npm run static` e incluye `index.html` y `local/portfolio.js` en el mismo cambio. Así se actualizan el perfil estático en inglés y la versión local bilingüe.

## Pruebas

Con Node.js 22 o posterior, ejecuta `npm test` para comprobar los idiomas, los enlaces, los recursos de los modelos y la sincronización del HTML.

Para las pruebas de navegador, ejecuta una vez `npm ci` y `npx playwright install chromium`. Después, usa `npm run test:browser`. Las pruebas sirven Three.js desde las dependencias locales y omiten las fuentes externas. Simulan escritorio y móvil, gestos táctiles, navegación por teclado y fallos de carga.
