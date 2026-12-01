# Herramientas del día a día

## Portal del empleado

El portal del empleado es la página interna de Cierzo Labs. Entras con tu cuenta de correo de la empresa y el doble factor. Desde ahí fichas, pides vacaciones y permisos, subes partes de baja, justificas gastos y descargas tus documentos.

Así se piden las vacaciones, paso a paso:

1. Abre el portal y entra en el menú **Ausencias**.
2. Pulsa **Nueva solicitud** y elige el tipo **Vacaciones**.
3. Marca la fecha de inicio y la de fin. El portal te enseña cuántos días laborables gastas y cuántos te quedan.
4. Si quieres, añade un comentario para tu responsable, por ejemplo qué dejas encargado mientras no estás.
5. Pulsa **Enviar**. Tu responsable de equipo recibe un aviso.

La antelación mínima depende de lo largas que sean las vacaciones:

- Hasta 2 días laborables: con 3 días laborables de antelación.
- De 3 a 5 días laborables: con 7 días naturales de antelación.
- Más de 5 días laborables seguidos: con 15 días naturales de antelación.

Quien aprueba es tu responsable de equipo, que responde en un máximo de tres días laborables. Después, Marta Villacampa, de Personas, confirma que te quedan días suficientes. Cuando ambas aprobaciones están hechas, te llega un correo de confirmación y el evento aparece en el calendario del equipo. Hasta que no recibas ese correo, no des las vacaciones por concedidas ni compres billetes sin posibilidad de cancelación.

Si necesitas cambiar o cancelar unas vacaciones ya aprobadas, vuelve a **Ausencias**, abre la solicitud y pulsa **Cancelar**; después haz una nueva si hace falta.

Los permisos con código PER-01 a PER-08 se piden en el mismo menú, eligiendo el tipo **Permiso** y adjuntando el justificante.

## Correo y chat

Todas las personas tienen una cuenta de Google Workspace con el correo nombre@cierzolabs.example. Usamos Gmail para el correo y Google Calendar para el calendario compartido. Mantén el calendario al día, con tus vacaciones, tus días de oficina y tus citas con clientes, para que el resto sepa cuándo localizarte.

Para hablar a diario usamos Google Chat. Hay unos cuantos espacios fijos:

- **General:** avisos para todo el mundo y conversación informal.
- **Técnica:** dudas de código, revisiones pendientes y novedades de los proyectos.
- **Clientes:** mensajes de comercios y presupuestos. Aquí lo gestiona Raquel Escuer.
- **Incidencias IT:** problemas informáticos. Se usa junto con los códigos IT.

Las videollamadas se hacen con Google Meet; cada reunión lleva su enlace en el evento del calendario.

Unas costumbres que nos ayudan a todos: responde en el chat en un plazo razonable dentro de tu jornada, pero sin sentirte obligado a hacerlo al instante si estás concentrado. Escribe mensajes completos, con el contexto, para que quien lo lea no tenga que preguntarte qué querías decir. Usa hilos para no mezclar temas. Y recuerda que los datos de clientes no se pegan en los espacios del chat: ver el manual de seguridad y datos.

Para temas serios, como una discusión o un asunto personal, mejor una llamada que un chat.

## Repositorios

Todo el código de Cierzo Labs vive en GitHub, en la organización cierzo-labs. Hay un repositorio por proyecto. Algunos ejemplos:

- **web-cierzo:** nuestra propia web.
- **base-comercio:** la base de la que partimos para una web nueva de un comercio.
- **docs-internas:** este manual y otros documentos del equipo.

Sergio Lacasta te da acceso el primer día con tu cuenta personal de GitHub. Tu cuenta debe tener activado el doble factor; sin él, GitHub no te deja entrar en la organización.

El editor que usamos todos es Visual Studio Code, con las extensiones que se recomiendan en cada proyecto (se instalan solas al abrirlo). Así todo el equipo comparte el mismo formato de código.

Para trabajar, clonas el repositorio, creas una rama, haces tus cambios y abres una pull request. Nadie escribe directamente en la rama principal; las reglas de ramas y commits están en el manual de normas de código.

Si necesitas acceso a un repositorio que todavía no ves, escribe a Sergio con el código IT-05.

## Contraseñas y doble factor

En Cierzo Labs te pedimos dos cosas para proteger tus cuentas: un gestor de contraseñas y doble factor.

**Gestor de contraseñas.** Usamos Bitwarden. Sergio te crea la cuenta el primer día. Dentro guardas todas las contraseñas de trabajo, y es el gestor quien las genera. Cada servicio tiene su propia contraseña, de al menos 16 caracteres y sin relación con tu vida personal. Nunca se reutiliza una contraseña. La contraseña maestra del gestor es la única que tienes que memorizar, así que elige una frase larga que solo tú conozcas.

**Doble factor.** Además de la contraseña, cada vez que entras en el correo, el portal o GitHub necesitas un código de seis cifras que genera una aplicación autenticadora en tu móvil. No usamos mensajes SMS, porque son más fáciles de interceptar. Al activarlo te darán unos códigos de recuperación: guárdalos dentro del gestor de contraseñas, no en el escritorio del portátil.

Reglas básicas:

1. No compartas contraseñas por chat ni por correo, ni siquiera con compañeros.
2. No apuntes contraseñas en papeles ni en archivos de texto.
3. Si sospechas que una contraseña se ha filtrado, cámbiala y avisa a Sergio.
4. Si pierdes el móvil donde tienes el doble factor, comunícalo de inmediato (código IT-03).

## Incidencias informáticas

Una incidencia es cualquier problema informático que te impide trabajar o te preocupa por seguridad. Para comunicarla, escribe en el espacio de chat Incidencias IT, o por correo a soporte@cierzolabs.example, y empieza el mensaje con el código. Sergio Lacasta responde en menos de dos horas laborables a lo urgente y en un día laborable al resto.

- **IT-01, no puedo entrar al correo:** comprueba la contraseña en el gestor y el código del doble factor; si sigue sin ir, avisa.
- **IT-02, he olvidado la contraseña del portal:** usa el enlace «He olvidado mi contraseña» de la pantalla de acceso; si no llega el correo, avisa.
- **IT-03, he perdido el móvil del doble factor:** avisa ya; Sergio comprueba tu identidad por videollamada y reinicia el doble factor.
- **IT-04, el portátil va muy lento o no arranca:** reinícialo una vez y, si persiste, avisa sin intentar arreglarlo tú.
- **IT-05, no tengo acceso a un repositorio:** indica el nombre del repositorio y tu usuario de GitHub.
- **IT-06, no se conecta el wifi o la VPN:** prueba con otra red, como el móvil compartido, y cuéntanos el error que ves.
- **IT-07, falla el audio o el vídeo de Google Meet:** comprueba los permisos del navegador y, si no se arregla, avisa.
- **IT-08, creo que he recibido un correo falso (phishing):** no pulses nada, no respondas y reenvía el correo a Sergio.
- **IT-09, he perdido o me han robado un dispositivo:** avisa de inmediato, de día o de noche; sigue los pasos del manual de seguridad.
- **IT-10, necesito un programa o una licencia nueva:** explica para qué y por qué; Sergio lo valida y lo instala.
