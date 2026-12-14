// Todos los textos de la web. Tono: el de la skill voz-taxico
// (cercano, de tú, sin anglicismos). Lo que va entre corchetes está pendiente.

export const navegacion = [
  { id: "servicios", texto: "Servicios" },
  { id: "para-todos", texto: "Para todos" },
  { id: "proyectos", texto: "Proyectos" },
  { id: "equipo", texto: "Equipo" },
];

export const portada = {
  etiqueta: "Provincia de Zaragoza",
  // Cada línea del titular animado. "resalte" queda en rojo al final.
  titular: [
    [{ texto: "El taxi de" }],
    [{ texto: "tu " }, { texto: "provincia,", resalte: true }],
    [{ texto: "en el móvil." }],
  ],
  entradilla:
    "TaxiCo te pone en contacto con los taxistas de tu zona. Pide un taxi al momento o resérvalo para otro día. Te lleva tu taxista de siempre.",
};

// Pueblos de toda la provincia de Zaragoza: cerca de la capital y también
// pequeños y alejados, que es donde más falta hace el taxi.
export const pueblos = [
  "Belchite",
  "Utebo",
  "Lécera",
  "Zuera",
  "Daroca",
  "Villanueva de Gállego",
  "Fuendetodos",
  "Uncastillo",
  "Fuentes de Ebro",
  "Caspe",
];

export const manifiesto = {
  antes: "En el pueblo, tu taxista te conoce de toda la vida. TaxiCo no cambia eso: solo te pone",
  resalte: "más fácil",
  despues: "pedir tu taxi, reservarlo o compartir coche con tus vecinos.",
};

export const servicios = [
  {
    icono: "taxi",
    titulo: "Taxi al momento",
    texto:
      "Mira qué taxistas pueden recogerte ahora en tu pueblo y pide uno en el acto. Un momentico y lo tienes en la puerta.",
  },
  {
    icono: "reserva",
    titulo: "Reserva programada",
    texto:
      "Para ir al hospital, a la estación o al aeropuerto. Eliges el día y la hora, y tu taxista te confirma la reserva.",
    lista: ["Botones grandes y pasos sencillos.", "Un familiar puede hacer la reserva por ti.", "Te avisamos el día antes."],
  },
];

export const vecinos = {
  aviso: "Servicio aparte · no es un taxi",
  titulo: "TaxiCo Vecinos: coche compartido",
  texto:
    "¿Un vecino baja a Zaragoza y lleva plazas libres? Te subes con él y compartís solo los gastos del viaje. Sin ánimo de lucro: nadie gana dinero, solo se reparte lo que cuesta ir.",
  nota: "Cada conductor indica si admite silla de ruedas plegable o mascotas.",
};

export const paraTodos = [
  {
    icono: "adaptado",
    titulo: "Taxi adaptado",
    texto:
      "Vehículos con rampa para silla de ruedas y ayuda para subir y bajar. Hay pocos en los pueblos, así que te recomendamos reservarlo con antelación.",
  },
  {
    icono: "asistencia",
    titulo: "Perro de asistencia",
    texto: "Siempre bienvenido, en cualquier taxi. La ley aragonesa reconoce tu derecho a viajar con él.",
  },
  {
    icono: "mascotas",
    titulo: "Acepta mascotas",
    texto: "Cada taxista indica si lleva animales de compañía, de qué tamaño y si hace falta transportín.",
  },
];

export const proyectos = [
  {
    titulo: "Piloto «Taxi al médico»",
    texto:
      "Acuerdo con entre 5 y 10 taxistas de varios pueblos de la provincia para atender las reservas a los hospitales de Zaragoza durante 3 meses, sin comisión.",
  },
  {
    titulo: "Piloto en barrios rurales de Zaragoza",
    texto:
      "Propuesta al Servicio de Movilidad del Ayuntamiento de Zaragoza para gestionar los viajes en taxi que ya subvenciona en Montañana, Peñaflor, Garrapinillos, Casetas y otros barrios rurales.",
  },
  {
    titulo: "Programa Ruta ZAC",
    texto:
      "Queremos presentarnos a la próxima convocatoria del programa de Zaragoza Activa para validar nuestro modelo de negocio.",
  },
];

export const contacto = {
  publicos: [
    {
      icono: "vecinos",
      titulo: "Vecinos y familiares",
      texto: "¿Quieres saber cuándo llega TaxiCo a tu pueblo o tienes alguna duda? Cuéntanos.",
    },
    {
      icono: "taxista",
      titulo: "Taxistas",
      texto: "Más carreras en tu zona, sin cambiar tu forma de trabajar. Tú decides qué viajes aceptas.",
    },
    {
      icono: "entidades",
      titulo: "Ayuntamientos y entidades",
      texto: "Si queréis colaborar en un piloto o estudiar ayudas a los viajes de vuestros vecinos, hablemos.",
    },
  ],
  // Si se vacían, se muestra un marcador. El teléfono sigue pendiente.
  email: "soportetaxic0@gmail.com",
  telefono: "",
};

// Página #/agentes: cada agente vive en su casa y, cuando trabaja, coge un
// taxi hasta la sede y aparece en su ventana. Los agentes son los de agente-reservas.
export const oficina = {
  etiqueta: "Nuestros agentes",
  titulo: "La sede de TaxiCo",
  entradilla:
    "Cada agente espera en su casa. Cuando le toca trabajar, coge un taxi y sube a la sede. Allí lo ves asomado a su ventana.",
  estados: {
    casa: "En casa",
    ida: "De camino a la sede, un momentico",
    sede: "Trabajando en la sede",
    vuelta: "Volviendo a casa",
  },
  botonIr: "Hablar",
  botonVolver: "Volver a casa",
  enLaSede: (cuantos, total) => `${cuantos} de ${total} en la sede`,
  chat: {
    titulo: (nombre) => `Habla con ${nombre}`,
    soyTaxista: "Escribes como el taxista",
    miTelefono: "Escribes desde el teléfono",
    escribe: "Escribe tu mensaje",
    enviar: "Enviar",
    pensando: "Pensando…",
    tu: "Tú",
    revisar: "Revisar reservas ahora",
    explicaCoordinador:
      "El coordinador no habla: revisa las reservas pendientes, se las ofrece a un taxista y avisa al equipo si nadie las coge.",
    nadaQueHacer: "Nada que hacer: no hay reservas pendientes que mover.",
    sinServidor:
      "No hay conexión con los agentes. Enciende el servidor: en la carpeta agente-reservas, ejecuta «uv run servidor.py».",
  },
  panel: {
    titulo: "Qué ha pasado",
    actualizar: "Actualizar",
    reservas: "Reservas",
    avisos: "Mensajes enviados",
    incidencias: "Incidencias",
    vacio: "Todavía nada.",
    estadosReserva: { pendiente_confirmacion: "Pendiente", confirmada: "Confirmada" },
    ofrecidaA: (id) => `ofrecida a ${id}`,
    aceptadaPor: (id) => `la lleva ${id}`,
    para: (telefono) => `Para ${telefono}`,
    urgente: "Urgente",
  },
};

export const agentes = [
  { id: "reservas", nombre: "RESERVAS", color: "#C8102E", tarea: "Pide taxi por WhatsApp a quien no usa la app." },
  { id: "taxista", nombre: "TAXISTA", color: "#3D6FB6", tarea: "El taxista acepta carreras, marca días libres o avisa de un retraso sin abrir la app." },
  { id: "atencion", nombre: "ATENCIÓN", color: "#5E7A3A", tarea: "Ayuda si el taxi no llega o te dejas algo. Lo serio lo lleva una persona." },
  { id: "coordinador", nombre: "COORDINADOR", color: "#D9822B", tarea: "Busca otro taxista si nadie acepta una reserva y avisa al equipo a tiempo." },
];

export const equipo = [
  {
    id: "unai",
    nombre: "Unai Sayago",
    nombreCorto: "Unai Sayago",
    perfil: "Desarrollador de Aplicaciones Multiplataforma",
    foto: "img/equipo/unai.jpg",
    encuadre: "50% 25%",
    presentacion: [
      "¡Hola! Soy Unai Sayago, desarrollador de aplicaciones multiplataforma (DAM), con formación previa en Sistemas Microinformáticos y Redes (SMR).",
      "Soy proactivo, resolutivo y aprendo rápido. Me interesan la innovación tecnológica, buscar soluciones creativas y el trabajo en equipo.",
    ],
    experiencia: [
      "Desarrollo de software y sistemas informáticos.",
      "Soporte técnico y resolución de incidencias.",
      "NASA Space Apps Challenge 2026: desarrollo de un videojuego interactivo de simulación de misiones espaciales.",
    ],
    habilidades: ["Desarrollo multiplataforma", "Sistemas y redes", "Soporte técnico", "Resolución de incidencias"],
    aprendiendo:
      "Ahora estoy ampliando conocimientos en inteligencia artificial generativa, cloud computing y herramientas de desarrollo asistido por IA.",
    formacion: [
      "Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM).",
      "Técnico en Sistemas Microinformáticos y Redes (SMR).",
    ],
    linkedin: "https://www.linkedin.com/in/unai-sayago-sanz-199285248/",
    github: "https://github.com/Virus34558",
  },
  {
    id: "juan-antonio",
    nombre: "Juan Antonio Alfaro Peña",
    nombreCorto: "Juan Antonio Alfaro",
    perfil: "Desarrollador de software backend",
    foto: "img/equipo/juan-antonio.jpg",
    encuadre: "50% 30%",
    presentacion: [
      "¡Hola! Soy Juan Antonio Alfaro Peña, desarrollador de software graduado en DAM, con formación previa en Sistemas Microinformáticos y Redes (SMR).",
      "Me especializo en desarrollo backend con Java y Spring Boot, diseño de APIs REST y bases de datos relacionales. Soy analítico y proactivo, y trabajo igual de bien en equipos presenciales que en remoto.",
    ],
    experiencia: [
      "Consultoría tecnológica en Viewnext: implementación de microservicios y soluciones de software.",
      "Frontend moderno con React y TailwindCSS.",
    ],
    habilidades: ["Java", "Spring Boot", "APIs REST", "SQL", "Microservicios", "React", "TailwindCSS"],
    formacion: [
      "Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM).",
      "Técnico en Sistemas Microinformáticos y Redes (SMR).",
    ],
    linkedin: "https://www.linkedin.com/in/juanantonioalfaro/",
    github: "https://github.com/Juaan20",
  },
  {
    id: "angel",
    nombre: "Ángel Luzón",
    nombreCorto: "Ángel Luzón",
    perfil: "Desarrollador full stack junior",
    foto: "img/equipo/angel.jpg",
    encuadre: "50% 30%",
    presentacion: [
      "Soy Ángel Luzón, desarrollador full stack junior con formación en Desarrollo de Aplicaciones Multiplataforma (DAM). Soy proactivo, resolutivo y comprometido, y me gusta trabajar en equipo.",
    ],
    destacado: "Me motiva ayudar a la gente a estar más conectada, y por eso formo parte de TaxiCo.",
    experiencia: [
      "Desarrollo de automatizaciones con inteligencia artificial y bots en una empresa.",
      "Soluciones en el entorno de Microsoft Azure.",
    ],
    habilidades: [
      "Full stack",
      "Inteligencia artificial",
      "Automatizaciones y bots",
      "Azure",
      "Big Data",
      "Machine Learning",
      "Cloud computing",
    ],
    formacion: [
      "Técnico Superior en Desarrollo de Aplicaciones Multiplataforma (DAM).",
      "Cursos de Inteligencia Artificial, Big Data, Cloud Computing y Machine Learning.",
    ],
    linkedin: "https://www.linkedin.com/in/%C3%A1ngel-luz%C3%B3n-balanz%C3%A1-9bab98241/",
    github: "https://github.com/AngelLuzon",
  },
];
