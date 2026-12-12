# Memorice Pokémon

**[Jugar en línea](https://alejandroaguil-byte.github.io/memorice-pokemon/)**

Abre **index.html** en un navegador moderno con la carpeta **assets** y los archivos JS y CSS a su lado. Puedes publicar esta misma carpeta como sitio estático en Vercel. Elige el directorio que contiene index.html y el ajuste «Other», sin comando de compilación.

## Cómo jugar

- Toca dos cartas o navega con las flechas y voltea con Enter o espacio. Dos cartas iguales forman una pareja. Toca una pareja resuelta para verla ampliada.
- En **Nueva partida** elige 6, 8, 12 o 18 parejas y una de cuatro ediciones. Los cambios se aplican al pulsar **Jugar**.
- En el modo clásico puedes jugar a tu ritmo. Contrarreloj concede 1:00, 1:30, 2:30 o 4:00 según el tamaño. El tiempo empieza con la primera carta o pista. Pulsa Esc para pausar o cerrar una ventana. Cambiar de pestaña también pausa la partida.
- Cada pista muestra las cartas durante dos segundos y conserva la primera carta elegida. Para las estrellas, suma dos intentos por pista a los intentos reales. Hasta 1,6 intentos por pareja obtienes tres estrellas. Hasta 2,4 obtienes dos. Cada victoria te da al menos una.
- Los récords distinguen modo y tamaño. Se comparan los intentos reales y, en caso de empate, el tiempo. La racha cuenta parejas consecutivas.

## Qué se guarda

**Mi álbum** reúne las parejas encontradas por edición, incluso si no completas la partida. El reparto favorece las que te faltan. El álbum, los récords, la última configuración y los ajustes de sonido se guardan localmente. Al recargar se reparte un nuevo tablero. El almacenamiento depende del navegador y de la ubicación del juego. Si se bloquea, puedes seguir jugando durante la sesión.

## Recursos

- **cards.js** contiene un catálogo local de 478 cartas de Pokémon de [TCGdex](https://tcgdex.dev/). Se seleccionaron nombres únicos por edición y se excluyeron cartas de entrenador y energía. Pokémon 151, Escarlata y Púrpura y Cenit Supremo usan ilustraciones en español. Set Base de 1999 usa las disponibles en inglés. Las imágenes se solicitan desde assets.tcgdex.net. Sin conexión cada carta muestra su número, símbolo y nombre. No se requiere una clave de API.
- **audio.js** sintetiza el tema original «Luz de lago» y los efectos mediante Web Audio. Música y efectos tienen controles independientes.
- **game.js** gestiona partidas, ventanas, controles, tiempos, álbum y récords. **game.css** adapta el tablero al dispositivo y respeta la preferencia de movimiento reducido.
- La fuente Jersey 10 se distribuye bajo la [licencia SIL OFL](assets/jersey-OFL.txt). El [fondo del valle](ARTE.md) se incluye localmente.
- Proyecto de fans sin afiliación oficial. Los nombres y las ilustraciones de las cartas pertenecen a sus respectivos titulares.

## Herramientas opcionales del paquete de desarrollo

Estas herramientas acompañan a la copia de desarrollo y no forman parte del sitio público. Desde el directorio superior de esa copia, ejecuta `python3 empaquetar.py` para generar el HTML portátil y el ZIP de fuentes. El HTML incluye el fondo, la fuente, los iconos, el juego y el sintetizador. Las ilustraciones de las cartas siguen cargándose bajo demanda.

Para ejecutar la prueba de juego con Node.js, instala Playwright en el directorio superior y ejecuta `npx playwright install chromium firefox`. Usa `node pruebas.cjs` para Chromium y `node pruebas.cjs --firefox` para Firefox. Agrega `--html` para probar el archivo portátil después de generarlo. La prueba bloquea las conexiones externas para comprobar el modo sin red.
