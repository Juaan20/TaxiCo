# Seguridad y protección de datos

## Datos de clientes

Trabajamos con datos de comercios y de las personas que les escriben: nombres, correos, teléfonos, textos de mensajes, fotos de sus tiendas. Son datos personales y la ley europea de protección de datos (el RGPD) nos obliga a tratarlos con cuidado. Pero, más allá de la ley, es cuestión de confianza: un comercio de barrio nos da acceso a su negocio y espera que lo cuidemos.

Reglas básicas:

1. **Solo lo necesario.** Pide y guarda solo los datos que hagan falta para el trabajo. Si no necesitas el teléfono de alguien para hacerle una web, no lo guardes.
2. **Solo donde toca.** Los datos de clientes viven en el correo de la empresa y en las carpetas compartidas de Google Drive del equipo. No los copies a tu móvil, a un USB, a una nota personal ni a un servicio que no sea de la empresa.
3. **Nada de datos reales en las pruebas.** Cuando pruebes una web, el formulario o una captura para una pull request, usa datos inventados, como nombres de ficción y correos acabados en example.com.
4. **Nada en los chats abiertos.** No pegues mensajes de clientes en los espacios de chat generales; si necesitas comentar uno, hazlo en un mensaje directo y solo con lo imprescindible.
5. **Cuando acabe, se borra.** Los mensajes de contacto se conservan un máximo de 12 meses salvo que haya una relación comercial en marcha.

Nuestra web no guarda los mensajes del formulario de contacto en ningún servidor. El formulario abre el programa de correo del visitante con el asunto ya escrito y es el visitante quien lo envía. Por eso los mensajes llegan a la bandeja de Atención a clientes, que gestiona Raquel Escuer. Esos correos no se reenvían fuera de la empresa.

Si un cliente o un visitante te pide que le enseñes, corrijas o borres sus datos, no respondas tú: pásaselo a Álvaro Pardo el mismo día. La ley nos da un plazo corto para contestar y él sabe cómo hacerlo.

Si por error mandas un correo con datos de un cliente a la persona equivocada, avisa a Álvaro Pardo ese mismo día. Un error comunicado a tiempo se arregla; un error escondido no.

## Qué no se sube nunca al repositorio

Un repositorio de GitHub guarda todo su historial, y cualquiera que tenga acceso puede verlo. Aunque borres un archivo en un commit posterior, sigue disponible en los commits antiguos. Por eso hay cosas que no deben subirse nunca, ni siquiera a un repositorio privado.

Lo que nunca se sube:

- El archivo `.env` y cualquier otro archivo con claves, sea cual sea su nombre.
- Claves de servicios externos, contraseñas y tokens de acceso, aunque sean de pruebas.
- Claves privadas, como las de SSH (por ejemplo, `id_ed25519`) y los certificados con extensión `.pem` o `.key`.
- Copias de bases de datos o exportaciones de clientes: hojas de cálculo con nombres y correos, listas de contactos, descargas del correo.
- Capturas de pantalla o grabaciones donde se vean datos reales de clientes.
- Copias de seguridad completas del portátil.
- Carpetas generadas automáticamente, como `node_modules`, que además pesan mucho y no hacen falta.

Cómo evitarlo:

1. Cada proyecto lleva un archivo `.gitignore` con estos archivos ya listados. No lo quites.
2. Antes de cada commit, revisa con `git status` qué archivos vas a subir.
3. Si necesitas compartir una clave, usa el gestor de contraseñas, no el repositorio.

Si te das cuenta de que has subido algo así, no intentes arreglarlo tú en silencio. Avisa de inmediato a Sergio Lacasta y a Álvaro Pardo, y cambia cuanto antes las claves expuestas. Borrar el archivo no es suficiente. Cuanto antes se avise, menos daño hace.

## Si pierdes el portátil

Pierdes el portátil, te lo roban o dejas de verlo en algún sitio. Le puede pasar a cualquiera, y no pasa nada si se actúa rápido. Los discos de nuestros portátiles están cifrados, así que quien lo encuentre no puede leer los archivos sin tu contraseña, pero aun así hay que tratarlo como un asunto serio.

Qué tienes que hacer, por orden:

1. **Avisa de inmediato.** Escribe o llama a Sergio Lacasta, con el código IT-09. Si es fuera de horario, llama al teléfono de guardia que figura en el portal del empleado. Cada hora cuenta, por eso no esperes a la mañana siguiente.
2. **Sergio bloquea el equipo.** Cierra tus sesiones, anula tus accesos y, si el portátil vuelve a conectarse a internet, lo borra a distancia.
3. **Cambia tus contraseñas.** Desde otro dispositivo, abre el gestor de contraseñas y cambia primero las del correo, el portal y GitHub. Si te cuesta, Sergio te acompaña.
4. **Revisa el doble factor.** Si el móvil también ha desaparecido, es la incidencia IT-03.
5. **Denuncia el robo.** Si te lo han robado, ve a la policía y guarda una copia de la denuncia; la subimos al portal.
6. **Cuenta qué había dentro.** Dile a Álvaro Pardo qué proyectos y datos de clientes tenías en el portátil. Él decide si hay que avisar a algún cliente.

Perder el portátil no tiene sanción si avisas a tiempo. Lo que sí es un problema es tardar días en decirlo. Mientras llega el equipo de sustitución, Sergio te presta uno para que puedas seguir trabajando.

Lo mismo vale para un móvil con el correo, el portal o el doble factor, o para una memoria USB con archivos de trabajo, aunque no debería haberlos.
