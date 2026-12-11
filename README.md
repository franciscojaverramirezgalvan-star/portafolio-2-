# Portafolio web – Francisco Javier Ramírez Galván

Portafolio profesional de Francisco Javier Ramírez Galván, estudiante de Ingeniería en Sistemas Computacionales en el ITESI (Irapuato, Guanajuato). Proyecto U3 de Programación web.

**Ver en línea:** https://franciscojaverramirezgalvan-star.github.io/portafolio-2-/

## Qué incluye

- **Proyectos:** Sabores (sistema web de restaurante con API REST, con demo interactiva y diagrama de arquitectura), nube privada con OpenStack (con arquitectura interactiva) y landing de Lucha Libre AAA.
- **Stack tecnológico** por áreas, con filtro que conecta cada tecnología con sus proyectos.
- **Sobre mí, Cómo trabajo y Trayectoria.**
- **Terminal interactiva** con comandos (`ayuda`, `whoami`, `neofetch`, `ls`, `cd`, `proyectos`, `ping`, `demo`, `tema`, `confeti`…).
- **Certificados y cursos:** al acercar el cursor se asoma el certificado, al pasar encima se ve la vista previa y al hacer clic se abre en grande.
- **CV descargable** en PDF.
- **Contacto** con validación y envío por PHP.
- **Español / English** con un botón, y **tema claro / oscuro**.

## Tecnologías

HTML5 semántico, CSS3 (mobile-first), JavaScript sin frameworks, el elemento `<dialog>` para las ventanas y PHP para el formulario de contacto. Todas las animaciones se desactivan si el sistema pide reducir el movimiento (`prefers-reduced-motion`).

## Estructura

```
index.html            página principal
contacto.php          envío del formulario de contacto (requiere PHP)
css/styles.css        estilos base
css/extra.css         animaciones e interacción
css/nuevo.css         idioma, OpenStack y certificados
js/main.js            navegación, filtros, formulario y diálogos
js/extra.js           red de nodos, terminal, cursor y confeti
js/nuevo.js           arquitectura de OpenStack y certificados
js/i18n.js            cambio de idioma
js/i18n-en.js         traducciones al inglés
assets/img/           capturas de los proyectos
assets/certificados/  imágenes de los certificados
assets/og-portafolio.jpg  imagen para la vista previa al compartir
demo/                 demo de la interfaz de Sabores
docs/                 CV y certificados en PDF
```

## Cómo actualizarlo

- **CV:** reemplaza `docs/CV-Francisco-Ramirez.pdf` por el nuevo, con el mismo nombre.
- **Traducciones:** están en `js/i18n-en.js`. La clave es el texto exacto en español; si cambias un texto en `index.html`, actualiza también su clave.
- **Formulario:** en `contacto.php` cambia `DESTINO` (el correo donde recibes los mensajes) y `REMITENTE` (un correo de tu dominio).

## Notas sobre la publicación

- **Formulario de contacto:** en un hosting con PHP (Hostinger) usa `contacto.php`. En GitHub Pages, que no ejecuta PHP, envía el mensaje con [FormSubmit](https://formsubmit.co) al correo de `data-to` en `index.html`. La primera vez llega un correo de activación: hay que abrirlo y tocar "Activate Form" una sola vez.
- **Vista previa al compartir:** WhatsApp y LinkedIn necesitan la dirección completa de la imagen. En `index.html`, en la línea `og:image`, usa
  `https://franciscojaverramirezgalvan-star.github.io/portafolio-2-/assets/og-portafolio.jpg`.
