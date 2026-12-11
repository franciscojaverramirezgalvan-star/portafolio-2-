# Portafolio web – Francisco Javier Ramírez Galván

Portafolio profesional individual (Proyecto U3, Programación web, ITESI). Presenta mis proyectos, mi stack, mi trayectoria y un formulario de contacto.

## Secciones
Hero con CV descargable, catálogo de 3 proyectos (Sabores con vista detallada de arquitectura, retos y resultados), stack por áreas sin barras de porcentaje, trayectoria y formación con constancia, y contacto con validación en JavaScript.

## Tecnologías
HTML5 semántico, CSS3 (mobile-first, tema claro y oscuro con botón), JavaScript vanilla y el elemento `<dialog>` para el modal.

## Estructura
```
index.html
css/styles.css
css/extra.css   animaciones e interacción extra
js/main.js
js/extra.js     red de nodos, terminal, cursor, confeti
assets/img/   capturas de proyectos (WebP)
demo/         demo del frontend de Sabores
docs/         CV y constancia en PDF
```
Las carpetas deben permanecer junto a `index.html`.

## Pendientes antes de entregar
Agrega tu CV en `docs/CV-Francisco-Ramirez.pdf`.

Tu correo aparece en tres lugares de `index.html`: el atributo `data-to` del formulario, el enlace de contacto (el botón Copiar lo toma de ahí) y el texto del enlace.

## Capa interactiva (extra.js / extra.css)
Red de nodos que reacciona al cursor en el hero (clic para lanzar nodos), cifras animadas, títulos que se decodifican, cursor con anillo, ondas al hacer clic, avance automático en "Cómo trabajo", terminal con comandos (`ayuda`, `neofetch`, `ls`, `cd`, `proyectos`, `ping`, `demo`, `tema`, `confeti`…), confeti al enviar el formulario y el código Konami (↑↑↓↓←→←→BA). Todo se desactiva con `prefers-reduced-motion`.

## Nuevo (diciembre 2026)
- **CV:** `docs/CV-Francisco-Ramirez.pdf`. Para actualizarlo, reemplaza ese archivo con el mismo nombre.
- **Formulario que envía correos:** `contacto.php` (requiere PHP, funciona en Hostinger). Arriba del archivo cambia `DESTINO` y, de preferencia, `REMITENTE` por un correo de tu dominio. Si la página se abre sin servidor, el formulario usa la app de correo como antes.
- **Vista previa al compartir:** `assets/og-portafolio.jpg` (1200×630). Al publicar, cambia en `index.html` la ruta de `og:image` por la dirección completa (https://tudominio.com/assets/og-portafolio.jpg).
- **Español / English:** botón ES/EN en el encabezado. Las traducciones están en `js/i18n-en.js`; la clave es el texto exacto en español.
- **Arquitectura interactiva de OpenStack:** botón en la tarjeta de OpenStack.
- **Certificados y cursos:** sección con tarjetas que se voltean.
