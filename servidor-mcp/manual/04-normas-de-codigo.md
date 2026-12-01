# Normas de código y trabajo con repositorios

## Normas de código

Estas son las quince normas de código de Cierzo Labs, de R-01 a R-15. No son un capricho: sirven para que cualquier persona del equipo pueda abrir cualquier proyecto y entenderlo en pocos minutos, que es justo lo que queremos al trabajar sin frameworks. Cada norma lleva una explicación corta y un ejemplo.

R-01, nombres descriptivos. Las variables y funciones se llaman por lo que hacen, en castellano, sin tildes ni eñes y en formato camelCase. Un nombre largo y claro es mejor que uno corto y misterioso. Así, al leer un archivo dentro de seis meses, no hay que adivinar qué guarda cada variable. Evita abreviaturas que solo entiende quien las escribió, y evita también los nombres genéricos como `dato`, `cosa` o `temp`. Ejemplo: `precioConDescuento` en lugar de `pcd`, o `abrirMenuMovil()` en lugar de `fn2()`.

R-02, formato único. Usamos dos espacios de sangría, nunca tabuladores, archivos en UTF-8 y un salto de línea final. Prettier lo aplica solo al guardar en VS Code, así que no hace falta discutirlo en las revisiones. Lo mismo vale para el CSS y el HTML: se formatean igual. Un archivo con el formato mezclado hace que las revisiones se llenen de cambios que no cambian nada. Ejemplo: si tu editor mete cuatro espacios, instala la extensión recomendada del proyecto y deja que formatee.

R-03, JavaScript moderno y sencillo. Escribe `const` por defecto, `let` solo cuando el valor cambia y nunca `var`. Comillas simples y punto y coma al final de cada instrucción. La razón es que `const` avisa a quien lee de que ese valor no se va a tocar, y eso quita dudas. Evita también las funciones anidadas muy profundas y las condiciones con muchos «y» y «o» juntos; mejor ponles nombre con una variable intermedia. Ejemplo: `const horario = 'lunes a viernes';`.

R-04, funciones pequeñas. Una función hace una sola cosa y no pasa de unas treinta líneas. Si necesitas un comentario para separar partes dentro de ella, esas partes son funciones distintas. Una función corta se prueba y se revisa fácilmente, y su nombre sirve de documentación. Si una función recibe más de tres parámetros, probablemente está haciendo demasiado. Ejemplo: en vez de `enviarFormulario()` que valida, construye el asunto y abre el correo, haz `validarFormulario()`, `construirAsunto()` y `abrirCorreo()`.

R-05, sin frameworks ni dependencias nuevas sin permiso. Trabajamos con HTML, CSS y JavaScript. Antes de añadir una librería comprueba si el navegador ya lo hace de forma nativa; si de verdad hace falta, lo hablas con Nuria Bielsa. Cada dependencia es algo que hay que mantener, actualizar y vigilar por si tiene fallos de seguridad; en una empresa pequeña ese coste lo notamos mucho. Ejemplo: para un diálogo emergente usa el elemento `<dialog>`, no una librería de modales.

R-06, HTML semántico. Cada etiqueta se usa para lo que sirve: `header`, `nav`, `main`, `section` y `footer` para la estructura, `button` para lo que se pulsa y `a` para lo que lleva a otra página. Un `div` con un clic no es un botón. Esto además ayuda a los lectores de pantalla y a los buscadores, que se apoyan en la estructura para entender la página. Los encabezados `h1` a `h3` se usan en orden, sin saltarse niveles, y solo hay un `h1` por página. Ejemplo: el menú va dentro de `<nav>` y el botón de pedir cita es un `<button>`.

R-07, accesibilidad desde el principio. Toda imagen lleva texto alternativo, todo campo de formulario lleva su etiqueta y el contraste entre texto y fondo debe ser suficiente para leerlo con sol en el móvil. Revisa también que todo se pueda manejar con el teclado, con el foco visible, y que un texto nunca se comunique solo con el color. Una web de un comercio la usan personas de todas las edades, y muchas la miran con prisa. Ejemplo: `<img src="pan.webp" alt="Hogazas de pan recién hechas en la panadería">`.

R-08, CSS primero para móvil. Se diseña para 360 píxeles de ancho y se amplía hacia pantallas mayores con `min-width`. Las clases van en minúsculas separadas por guiones. Después de escribir tus estilos, abre las herramientas del navegador y mira la web a 360 píxeles y a 1280. Si aparece una barra de desplazamiento horizontal en el móvil, algo se sale de la caja y hay que arreglarlo antes de seguir. Ejemplo: `.tarjeta-proyecto` en la hoja de estilos, y una media query `@media (min-width: 768px)` para el escritorio.

R-09, sin números mágicos. Cualquier valor con significado se guarda en una constante con nombre o en una variable de CSS. Así, si el comercio cambia de color o de número de fotos, se modifica en un solo sitio. Esto también vale para textos que se repiten, como el teléfono o el horario de un cliente. Ejemplo: `const MAX_FOTOS = 6;` y `--color-principal: #2a6f97;`, en lugar de repetir 6 y el color en veinte sitios.

R-10, comentarios que explican el porqué. El código ya dice qué hace; el comentario cuenta por qué lo hace así. Un comentario que repite el código sobra. Los buenos comentarios avisan de decisiones no evidentes, de trucos necesarios por un fallo de un navegador y de cosas pendientes con una fecha. Si te ves explicando mucho código con comentarios, probablemente el código se pueda escribir más claro. Ejemplo: `// mailto porque no tenemos servidor donde guardar mensajes`, y no `// abre el correo`.

R-11, nada de código muerto ni restos de pruebas. Antes de hacer commit borra los `console.log`, el código comentado y los archivos que no se usan: Git ya guarda la historia. Un proyecto limpio se entiende mejor y pesa menos. La regla se aplica también al CSS: las reglas de estilo que ya nadie usa se borran, no se «guardan por si acaso». Ejemplo: si quieres conservar una idea antigua, abre una rama, no la dejes comentada en el archivo.

R-12, ningún secreto en el código. Las claves, contraseñas y tokens nunca se escriben en un archivo que se suba al repositorio; se leen del archivo `.env` local. Un secreto que se sube una vez hay que darlo por perdido, aunque lo borres después, porque el historial de Git lo conserva. Los detalles de cómo se manejan están más abajo, en la sección del archivo .env. Ejemplo: `const clave = process.env.CLAVE_MAPAS;`, y nunca `const clave = 'abc123';`.

R-13, los datos de los visitantes no son de fiar. Todo texto que escribe un visitante, como el asunto o el mensaje del formulario, se trata como peligroso: se valida y se inserta en la página como texto, nunca como HTML. Esta regla protege a los comercios y a sus clientes. La web del formulario de contacto, por ejemplo, tiene que aguantar que alguien escriba en el asunto etiquetas HTML o scripts, sin que pase nada raro. Ejemplo: usa `elemento.textContent = mensaje`, no `elemento.innerHTML = mensaje`, para que un mensaje con etiquetas no ejecute nada.

R-14, imágenes ligeras. Las fotos se exportan en WebP o AVIF, con un ancho máximo de 1600 píxeles y un peso de menos de 200 KB. Las que quedan fuera de la primera pantalla se cargan de forma diferida. Una web que tarda en cargar en un móvil con poca cobertura hace que el cliente final se marche antes de ver la carta del bar o el catálogo de la tienda. Antes de subir una foto, redúcela con la herramienta de compresión del proyecto. Ejemplo: `<img src="foto.webp" loading="lazy" width="800" height="600" alt="...">`, con anchura y altura puestas para que la página no salte al cargar.

R-15, prueba antes de pedir revisión. Antes de abrir una pull request abres la web tú mismo, la miras a 360 píxeles de ancho y en escritorio, pulsas todo lo que has tocado y compruebas que la consola del navegador no muestra errores. Pedir la revisión de algo que ni tú mismo has abierto hace perder el tiempo a quien revisa. Si tienes dudas de si algo funciona en otro navegador, dilo en la descripción de la pull request para que se mire con más cuidado. Ejemplo: si has cambiado el formulario, rellénalo con datos inventados y comprueba que el correo se abre con el asunto escrito.

En conjunto, si dudas entre dos formas de escribir algo, elige la que otra persona entendería antes. Cuando una norma no se ajuste a un caso concreto, se puede saltar, pero hay que dejar un comentario con el motivo y avisar en la revisión. Las normas se revisan cada seis meses: si crees que alguna sobra, ha quedado vieja o falta una nueva, propónlo en el espacio de chat Técnica y Nuria Bielsa la llevará a la siguiente reunión.

## Ramas y commits

La rama principal se llama `main` y siempre tiene que estar en un estado que se pueda publicar. Nadie escribe directamente en ella: está protegida y solo se une a través de una pull request revisada.

Para cada tarea creas una rama nueva a partir de `main`. El nombre lleva un prefijo que dice qué tipo de cambio es, una barra y una descripción corta en minúsculas con guiones:

- `feature/ficha-equipo` para algo nuevo.
- `fix/menu-movil-cortado` para corregir un fallo.
- `docs/actualizar-manual` para documentación.

Los commits se escriben en castellano, en presente y en imperativo, con un mensaje que explique qué hace el cambio, no cómo. Empieza con un prefijo: `feat:`, `fix:`, `docs:` o `style:`. Ejemplos: `feat: añade la ficha de cada persona del equipo` o `fix: arregla el menú cortado en móviles de 360 px`.

Haz commits pequeños y frecuentes, cada uno con un solo propósito, para que sea fácil revisarlos y deshacerlos. Un commit que dice «cambios varios» no ayuda a nadie.

Cuando acabas, subes tu rama a GitHub y abres una pull request. Al unirla a `main` usamos «squash», que junta todos tus commits en uno, y borramos la rama. Si tu rama se queda atrás respecto a `main`, actualízala antes de pedir la revisión.

## Revisiones de código

Todo cambio pasa por una pull request, y toda pull request necesita al menos una aprobación de otra persona del equipo antes de unirse a `main`. Nadie aprueba su propio trabajo, ni siquiera la persona más veterana.

Cuando abres una pull request:

1. Ponle un título claro y explica en dos o tres líneas qué cambias y por qué.
2. Si hay un cambio visual, añade una captura de pantalla con datos inventados.
3. Mantenla pequeña: por debajo de las 400 líneas cambiadas. Si es más grande, pártela en dos.
4. Comprueba tú primero la norma R-15, es decir, que lo has probado.

Cuando te toca revisar:

- Respondes en un día laborable como máximo. Una pull request parada bloquea a otra persona.
- Lees el código con las normas R-01 a R-15 delante y miras si el cambio resuelve lo que dice resolver.
- Comentas con amabilidad y con una propuesta, no solo con una crítica. Distingue lo que es imprescindible de lo que es una sugerencia.
- Si no estás de acuerdo con quien escribió el código, hablad por videollamada. Si no os ponéis de acuerdo, decide Nuria Bielsa.

Quien recibe comentarios no se los toma como algo personal: la revisión es sobre el código, no sobre la persona. Y se agradece mucho que alguien te encuentre un fallo antes de que lo vea un cliente.

## El archivo .env

El archivo `.env` es un archivo de texto que vive solo en tu portátil, dentro de la carpeta del proyecto. Guarda los valores secretos o que cambian según la máquina: claves de servicios externos, contraseñas, enlaces de pruebas. Cada línea tiene el formato `NOMBRE=valor`.

Reglas del `.env`:

1. El `.env` nunca se sube a GitHub. Para asegurarlo, el nombre `.env` debe aparecer en el archivo `.gitignore` de cada proyecto, y la base de proyecto ya lo trae puesto.
2. Sí se sube un archivo `.env.example`, que tiene los mismos nombres pero sin los valores reales, para que quien llegue sepa qué tiene que rellenar.
3. Las claves reales no se envían por chat ni por correo: se comparten desde el gestor de contraseñas.
4. Cada persona tiene sus propias claves de desarrollo siempre que se pueda, no las de producción.

Antes de cada commit, mira con `git status` que no aparece `.env` entre los archivos que vas a subir. Si lo ves, algo falla en el `.gitignore`.

Si subes un `.env` por error, no basta con borrarlo en un nuevo commit, porque la historia de Git lo conserva. Avisa enseguida a Sergio Lacasta y a Álvaro Pardo, y cambia todas las claves que contenía; con las claves ya cambiadas, el riesgo desaparece.
