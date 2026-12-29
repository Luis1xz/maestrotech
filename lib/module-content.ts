/** Guías y actividades de los módulos del curso de ingreso (generado desde los paquetes del 28 de diciembre de 2026). */

export interface ModuleActivityDef {
  /** Página del paquete (lib/ingreso-pages.ts), o 'area' para la ruta que elige el participante */
  slug: string
  /** Vistas de la página que se muestran en este paso: [vista, etiqueta] */
  views: [string, string][]
  /** La página conserva su propia navegación interna */
  full?: boolean
}

export interface LiveSession {
  nombre: string
  texto: string
  inicio: string
  fin: string
}

export const MODULE_ACTIVITIES: Record<string, ModuleActivityDef> = {
  "les-m0-v4": {
    "slug": "aula-m0",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m0-p3": {
    "slug": "aula-m0",
    "views": [
      [
        "lectura",
        "Lectura"
      ]
    ]
  },
  "les-m0-p4": {
    "slug": "aula-m0",
    "views": [
      [
        "taller",
        "Taller"
      ],
      [
        "encuentro",
        "Taller de antecedentes"
      ]
    ]
  },
  "les-m1-v": {
    "slug": "aula-m1",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m1-p3": {
    "slug": "aula-m1",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m1-p4": {
    "slug": "aula-m1",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m2-v": {
    "slug": "aula-m2",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m2-p3": {
    "slug": "aula-m2",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m2-p4": {
    "slug": "aula-m2",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m3-v": {
    "slug": "aula-m3",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m3-p3": {
    "slug": "aula-m3",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m3-p4": {
    "slug": "aula-m3",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m4-v": {
    "slug": "aula-m4",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m4-p3": {
    "slug": "aula-m4",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m4-p4": {
    "slug": "aula-m4",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m5-v": {
    "slug": "aula-m5",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m5-p3": {
    "slug": "aula-m5",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m5-p4": {
    "slug": "aula-m5",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m6-v": {
    "slug": "aula-m6",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m6-p3": {
    "slug": "aula-m6",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m6-p4": {
    "slug": "aula-m6",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m7-v": {
    "slug": "aula-m7",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m7-p3": {
    "slug": "aula-m7",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m7-p4": {
    "slug": "aula-m7",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m8-v": {
    "slug": "aula-m8",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m8-p3": {
    "slug": "aula-m8",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m8-p4": {
    "slug": "aula-m8",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m9-v": {
    "slug": "aula-m9",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m9-p3": {
    "slug": "aula-m9",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m9-p4": {
    "slug": "aula-m9",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m10-v": {
    "slug": "aula-m10",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m10-p3": {
    "slug": "aula-m10",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m10-p4": {
    "slug": "aula-m10",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m11-v": {
    "slug": "aula-m11",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m11-p3": {
    "slug": "aula-m11",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m11-p4": {
    "slug": "aula-m11",
    "views": [
      [
        "encuentro",
        "Primer encuentro"
      ],
      [
        "taller",
        "Segundo encuentro: taller"
      ]
    ]
  },
  "les-m12-v": {
    "slug": "aula-m12",
    "views": [
      [
        "videos",
        "Videos"
      ]
    ]
  },
  "les-m12-p3": {
    "slug": "aula-m12",
    "views": [
      [
        "lectura",
        "Lectura"
      ],
      [
        "repaso",
        "Repaso con casos"
      ]
    ]
  },
  "les-m12-p4": {
    "slug": "aula-m12",
    "views": [
      [
        "encuentro",
        "Encuentro"
      ],
      [
        "taller",
        "Taller"
      ]
    ]
  },
  "les-m11-ps": {
    "slug": "aula-semanal",
    "views": [
      [
        "",
        "Práctica semanal"
      ]
    ],
    "full": true
  },
  "les-m11-s1": {
    "slug": "aula-sim1",
    "views": [
      [
        "",
        "Simulacro general 1"
      ]
    ],
    "full": true
  },
  "les-m11-s2": {
    "slug": "aula-sim2",
    "views": [
      [
        "",
        "Simulacro general 2"
      ]
    ],
    "full": true
  },
  "les-m12-area": {
    "slug": "area",
    "views": [
      [
        "",
        "Ruta de su área"
      ]
    ],
    "full": true
  }
}

export const MODULE_GUIDES: Record<string, { objetivo: string; tareas: string[]; producto?: string; cuando?: string; sesiones?: LiveSession[] }> = {
  "les-m0-p3": {
    "objetivo": "Al terminar podrá: reconocer una fuente oficial y descartar un rumor; leer la ficha de un empleo y saber si cumple los requisitos; calcular su puntaje ponderado antes de que lo publiquen; actuar a tiempo ante un resultado que considera equivocado; construir un plan de estudio que resista una semana difícil.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m0-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Taller en vivo: miércoles 13 de enero de 2027, de 7:00 a 9:00 p. m. Taller de antecedentes: sábado 30 de enero de 2027, de 9:00 a 11:00 a. m.",
    "sesiones": [
      {
        "nombre": "Taller en vivo",
        "texto": "miércoles 13 de enero de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-01-13T19:00:00-05:00",
        "fin": "2027-01-13T21:00:00-05:00"
      },
      {
        "nombre": "Taller de antecedentes",
        "texto": "sábado 30 de enero de 2027, de 9:00 a 11:00 a. m.",
        "inicio": "2027-01-30T09:00:00-05:00",
        "fin": "2027-01-30T11:00:00-05:00"
      }
    ]
  },
  "les-m1-p1": {
    "objetivo": "Conocer su punto de partida en «Derecho a la educación, normas y política educativa» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 25 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m1-v": {
    "objetivo": "Una norma se aprende cuando sirve para resolver algo: una niña sin documentos, un cobro indebido, una vacante que nadie provee. Aprenda a reconocer el derecho en juego y a quién le corresponde responder.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m1-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 15 preguntas sobre 5 casos, 40 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m1-p3": {
    "objetivo": "Al terminar podrá: reconocer cuándo una práctica escolar vulnera el derecho a la educación; distinguir lo que la ley fija de lo que la institución puede decidir; dirigir una exigencia a la autoridad competente; leer una política o una cifra y advertir a quién deja por fuera; construir y revisar una pregunta como las del concurso.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m1-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 20 de enero de 2027, de 7:00 a 9:00 p. m. Segundo encuentro, con taller: miércoles 27 de enero de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 20 de enero de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-01-20T19:00:00-05:00",
        "fin": "2027-01-20T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 27 de enero de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-01-27T19:00:00-05:00",
        "fin": "2027-01-27T21:00:00-05:00"
      }
    ]
  },
  "les-m2-p1": {
    "objetivo": "Conocer su punto de partida en «Institución educativa y gestión escolar» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 25 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m2-v": {
    "objetivo": "Quién decide, con qué procedimiento y para quién. Aprenda a resolver los casos en que todas las opciones parecen razonables y solo una respeta la norma y los derechos.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m2-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 15 preguntas sobre 5 casos, 40 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m2-p3": {
    "objetivo": "Al terminar podrá: tramitar una modificación del PEI sin omitir a la comunidad; reconocer qué órgano puede decidir cada asunto; clasificar una situación de convivencia y garantizar el debido proceso; convertir una evidencia en una meta que se pueda verificar; resolver dudas de jornada y calendario con la norma vigente.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m2-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 3 de febrero de 2027, de 7:00 a 9:00 p. m. Segundo encuentro, con taller: miércoles 10 de febrero de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 3 de febrero de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-02-03T19:00:00-05:00",
        "fin": "2027-02-03T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 10 de febrero de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-02-10T19:00:00-05:00",
        "fin": "2027-02-10T21:00:00-05:00"
      }
    ]
  },
  "les-m3-p1": {
    "objetivo": "Conocer su punto de partida en «Desarrollo y aprendizaje» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 25 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m3-v": {
    "objetivo": "Un estudiante acierta en el cuaderno y no sabe explicar por qué. Otro se equivoca siempre de la misma manera. Aprenda a leer lo que ocurre detrás de una respuesta y a decidir qué ayuda ofrecer.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m3-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 15 preguntas sobre 5 casos, 40 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m3-p3": {
    "objetivo": "Al terminar podrá: descubrir la idea que hay detrás de un error; describir lo que observa sin poner etiquetas; dar la ayuda necesaria y saber cuándo retirarla; convertir un saber de la familia en punto de partida de una clase; escribir un objetivo que permita reconocer si hubo aprendizaje.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m3-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 17 de febrero de 2027, de 7:00 a 9:00 p. m. Segundo encuentro, con taller: miércoles 24 de febrero de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 17 de febrero de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-02-17T19:00:00-05:00",
        "fin": "2027-02-17T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 24 de febrero de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-02-24T19:00:00-05:00",
        "fin": "2027-02-24T21:00:00-05:00"
      }
    ]
  },
  "les-m4-p1": {
    "objetivo": "Conocer su punto de partida en «Pedagogía y didáctica» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 25 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m4-v": {
    "objetivo": "La feria quedó hermosa, las familias aplaudieron y casi nadie aprendió lo previsto. Aprenda a mirar qué hace pensar una clase, a elegir la estrategia que conviene y a explicar por qué la eligió.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m4-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 15 preguntas sobre 5 casos, 40 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m4-p3": {
    "objetivo": "Al terminar podrá: reconocer el modelo pedagógico por lo que ocurre en el aula; anticipar qué idea del grupo se opondrá a la explicación; elegir una estrategia según lo que se quiere enseñar; decidir cuándo una tecnología aporta y cuándo adorna; llevar los problemas del territorio a la clase sin imponer una respuesta.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m4-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 3 de marzo de 2027, de 7:00 a 9:00 p. m. Segundo encuentro, con taller: miércoles 10 de marzo de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 3 de marzo de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-03-03T19:00:00-05:00",
        "fin": "2027-03-03T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 10 de marzo de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-03-10T19:00:00-05:00",
        "fin": "2027-03-10T21:00:00-05:00"
      }
    ]
  },
  "les-m5-p1": {
    "objetivo": "Conocer su punto de partida en «Currículo» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 25 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m5-v": {
    "objetivo": "El plan de estudios cumple todos los referentes y no menciona el lugar donde se enseña. Aprenda a leer lo que un currículo dice, lo que hace y lo que calla, y a decidir con razones qué vale la pena enseñar.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m5-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 15 preguntas sobre 5 casos, 40 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m5-p3": {
    "objetivo": "Al terminar podrá: distinguir lo escrito, lo enseñado y lo aprendido; reconocer qué puede decidir su institución y quién lo adopta; usar lineamientos, estándares y DBA sin coleccionar códigos; convertir un tema común en un problema que necesite varias áreas; situar una unidad en el territorio sin encerrarla en él.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m5-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 17 de marzo de 2027, de 7:00 a 9:00 p. m. El miércoles 24, Semana Santa, no hay encuentro. Segundo encuentro, con taller: miércoles 31 de marzo de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 17 de marzo de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-03-17T19:00:00-05:00",
        "fin": "2027-03-17T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 31 de marzo de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-03-31T19:00:00-05:00",
        "fin": "2027-03-31T21:00:00-05:00"
      }
    ]
  },
  "les-m6-p1": {
    "objetivo": "Conocer su punto de partida en «Evaluación» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 40 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m6-v": {
    "objetivo": "El 40 % de un grado reprueba el primer período. ¿Falló el grupo, la clase o la prueba? Aprenda a leer lo que una evaluación revela, a decidir con justicia y a decirle a un estudiante algo que de verdad pueda usar.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m6-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 20 preguntas sobre 5 casos, 50 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m6-p3": {
    "objetivo": "Al terminar podrá: usar lo que descubre una evaluación para cambiar la enseñanza; aplicar el sistema institucional de evaluación y proteger los derechos del estudiante; escribir criterios que miren el aprendizaje; retroalimentar con precisión, también cuando tiene 160 estudiantes; leer un informe de resultados sin convertirlo en una tabla de posiciones.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m6-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 7 de abril de 2027, de 7:00 a 9:00 p. m. Segundo encuentro, con taller: miércoles 14 de abril de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 7 de abril de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-04-07T19:00:00-05:00",
        "fin": "2027-04-07T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 14 de abril de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-04-14T19:00:00-05:00",
        "fin": "2027-04-14T21:00:00-05:00"
      }
    ]
  },
  "les-m7-p1": {
    "objetivo": "Conocer su punto de partida en «Inclusión y diversidad» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 40 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m7-v": {
    "objetivo": "Hay matrícula, hay rampa y hay cinco firmas. Y en el recreo, el estudiante sigue solo. Aprenda a encontrar lo que impide participar y a cambiarlo, sin lástima, sin etiquetas y sin esperar a que alguien más lo haga.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m7-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 20 preguntas sobre 5 casos, 50 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m7-p3": {
    "objetivo": "Al terminar podrá: reconocer una barrera sin culpar a la persona; planear una clase con varias entradas y un mismo propósito; convertir un PIAR en decisiones que se noten en el aula; tratar los saberes de los pueblos como conocimiento; responder con firmeza a la discriminación sin exponer a quien la sufre.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m7-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 21 de abril de 2027, de 7:00 a 9:00 p. m. Segundo encuentro, con taller: miércoles 28 de abril de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 21 de abril de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-04-21T19:00:00-05:00",
        "fin": "2027-04-21T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 28 de abril de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-04-28T19:00:00-05:00",
        "fin": "2027-04-28T21:00:00-05:00"
      }
    ]
  },
  "les-m8-p1": {
    "objetivo": "Conocer su punto de partida en «Convivencia y ciudadanía» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 40 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m8-v": {
    "objetivo": "El acta está firmada, los tiempos se cumplieron y el caso aparece cerrado. El lunes, todo vuelve a empezar. Aprenda a ver el poder detrás del conflicto, a cambiar lo que lo alimenta y a reparar lo que un sello no repara.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m8-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 20 preguntas sobre 5 casos, 50 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m8-p3": {
    "objetivo": "Al terminar podrá: distinguir un conflicto de una relación de abuso; convertir los registros de convivencia en decisiones de prevención; conducir una reparación y saber cuándo no hacerla; actuar ante el ciberacoso y la desinformación; educar para la paz con la comunidad y sin exponer a nadie.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m8-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 5 de mayo de 2027, de 7:00 a 9:00 p. m. Segundo encuentro, con taller: miércoles 12 de mayo de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 5 de mayo de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-05-05T19:00:00-05:00",
        "fin": "2027-05-05T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 12 de mayo de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-05-12T19:00:00-05:00",
        "fin": "2027-05-12T21:00:00-05:00"
      }
    ]
  },
  "les-m9-p1": {
    "objetivo": "Conocer su punto de partida en «Lectura crítica» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 40 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m9-v": {
    "objetivo": "Dos columnas usan el mismo dato para defender ideas opuestas. Una barra crece sola. Un boletín agradece lo que nadie agradeció. Aprenda a encontrar lo que un texto defiende, lo que esconde y lo que de verdad puede probar.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m9-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 25 preguntas sobre 5 casos, 65 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m9-p3": {
    "objetivo": "Al terminar podrá: distinguir la tesis del tema, del ejemplo y de sus versiones exageradas; dibujar un argumento y encontrar la idea que une sus partes; sacar a la luz los supuestos sin inventar intenciones; reconocer errores de razonamiento y responderlos con respeto; leer tablas y gráficas, y poner a conversar varios textos.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m9-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 19 de mayo de 2027, de 7:00 a 9:00 p. m. Segundo encuentro, con taller: miércoles 26 de mayo de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 19 de mayo de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-05-19T19:00:00-05:00",
        "fin": "2027-05-19T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 26 de mayo de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-05-26T19:00:00-05:00",
        "fin": "2027-05-26T21:00:00-05:00"
      }
    ]
  },
  "les-m10-p1": {
    "objetivo": "Conocer su punto de partida en «Razonamiento cuantitativo» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 40 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m10-v": {
    "objetivo": "¿Qué grupo mejoró más? La respuesta intuitiva falla. Un promedio que no describe a nadie, una máquina que acierta casi siempre y acusa a inocentes, un tanque que «alcanza». Aprenda a hacer la pregunta correcta antes de hacer la cuenta.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m10-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 25 preguntas sobre 5 casos, 70 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m10-p3": {
    "objetivo": "Al terminar podrá: comparar grupos de distinto tamaño sin dejarse llevar por el número mayor; manejar porcentajes, puntos y rebajas sucesivas sin calculadora; leer tablas y gráficas, incluidas las que engañan sin mentir; elegir un resumen que no desaparezca a nadie; decidir con incertidumbre y argumentar con datos.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m10-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 2 de junio de 2027, de 7:00 a 9:00 p. m. Segundo encuentro, con taller: miércoles 9 de junio de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 2 de junio de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-06-02T19:00:00-05:00",
        "fin": "2027-06-02T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 9 de junio de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-06-09T19:00:00-05:00",
        "fin": "2027-06-09T21:00:00-05:00"
      }
    ]
  },
  "les-m11-p1": {
    "objetivo": "Conocer su punto de partida en «Competencias blandas y prueba psicotécnica» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 40 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m11-v": {
    "objetivo": "Todas las opciones parecen correctas y solo una es profesional. Un regalo con cariño, un chiste en el grupo, un favor de seis números, un mensaje a las 2:30 de la tarde. Aprenda a decidir cuando no hay tiempo, y a explicar por qué.",
    "tareas": [
      "Vea las 6 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m11-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 25 preguntas sobre 5 casos, 65 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m11-p3": {
    "objetivo": "Al terminar podrá: liderar sin mandar y sin volverse indispensable; decidir con ética cuando dos cosas buenas chocan; decir lo difícil sin herir y repartir el crédito; mediar por necesidades y participar en lo público sin usar a los estudiantes; resolver casos de juicio situacional y afrontar la prueba psicotécnica con honestidad.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m11-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Primer encuentro: miércoles 16 de junio de 2027, de 7:00 a 9:00 p. m. Segundo encuentro, con taller: miércoles 23 de junio de 2027, de 7:00 a 9:00 p. m.",
    "sesiones": [
      {
        "nombre": "Primer encuentro",
        "texto": "miércoles 16 de junio de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-06-16T19:00:00-05:00",
        "fin": "2027-06-16T21:00:00-05:00"
      },
      {
        "nombre": "Segundo encuentro, con taller",
        "texto": "miércoles 23 de junio de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-06-23T19:00:00-05:00",
        "fin": "2027-06-23T21:00:00-05:00"
      }
    ]
  },
  "les-m12-p1": {
    "objetivo": "Conocer su punto de partida en «Saber su área y saber enseñarla» antes de estudiar.",
    "tareas": [
      "Presente el simulacro sin consultar: 10 casos, 40 minutos, un intento.",
      "Al entregar, lea la explicación de cada opción y mire sus resultados por competencia.",
      "Anote sus dos competencias más débiles: por ellas conviene empezar."
    ],
    "producto": "Diagnóstico inicial por competencia. No suma a la nota."
  },
  "les-m12-v": {
    "objetivo": "Usted sabe mucho de su área. La prueba le va a preguntar algo más: por qué un estudiante se equivoca, qué tarea le ayudaría y cómo lo sabría usted el viernes. Empiece aquí y siga después con la ruta de su cargo.",
    "tareas": [
      "Vea las 4 cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta que aparece en cada una antes de seguir.",
      "Escriba en sus apuntes qué idea suya cambió."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m12-p5": {
    "objetivo": "Comprobar lo aprendido y medir su ganancia frente al simulacro de entrada.",
    "tareas": [
      "Presente el simulacro: 15 preguntas sobre 5 casos, 40 minutos, un intento.",
      "Su ganancia de aprendizaje se calcula sola con el resultado de la entrada.",
      "Revise por qué cada opción es o no correcta antes de pasar al siguiente módulo."
    ],
    "producto": "Resultado de salida y ganancia de aprendizaje."
  },
  "les-m12-p3": {
    "objetivo": "Al terminar podrá: convertir un contenido que domina en una decisión de enseñanza; descubrir la idea que hay detrás de un error; usar lineamientos, estándares, DBA y orientaciones sin copiarlos; reconocer y preparar una clase en la que los estudiantes piensan; escoger su ruta y organizar seis semanas de estudio que funcionen.",
    "tareas": [
      "Lea las unidades en el orden que prefiera. Cada una parte de una idea común y la contrasta con la norma.",
      "Responda «Deténgase y piense» y marque la unidad como estudiada.",
      "Practique con los casos de repaso de módulos anteriores.",
      "Cierre con las tarjetas de repaso activo."
    ],
    "producto": "Unidades marcadas y reflexiones escritas. Se guardan en su cuenta.",
    "cuando": "Tiempo estimado: 90 minutos. Puede hacerlo en varias sesiones."
  },
  "les-m12-p4": {
    "objetivo": "Aplicar lo estudiado a casos reales, con sus compañeros y con un producto propio.",
    "tareas": [
      "Antes de conectarse, termine el simulacro de entrada, los videos y las primeras unidades de la lectura.",
      "Trabaje en el formato de esta página durante el encuentro. Lo que escriba queda guardado.",
      "Si no pudo asistir, vea la grabación y haga las mismas actividades a su ritmo."
    ],
    "producto": "Producto del taller, listo para descargar.",
    "cuando": "Encuentro en vivo: miércoles 30 de junio de 2027, de 7:00 a 9:00 p. m. El taller se hace a su ritmo, después del encuentro.",
    "sesiones": [
      {
        "nombre": "Encuentro en vivo",
        "texto": "miércoles 30 de junio de 2027, de 7:00 a 9:00 p. m.",
        "inicio": "2027-06-30T19:00:00-05:00",
        "fin": "2027-06-30T21:00:00-05:00"
      }
    ]
  },
  "les-m0-v4": {
    "objetivo": "Muchas personas preparadas pierden la plaza por una fecha, un documento ilegible o un rumor. Aprenda a leer la convocatoria, a calcular sus posibilidades y a estudiar con la vida que tiene.",
    "tareas": [
      "Vea las seis cápsulas con Wílmer, la profesora Eneida, la rectora Carmenza y don Albeiro.",
      "Responda la pregunta de cada una antes de seguir.",
      "Compare su situación con la de los personajes y anote qué debe revisar en SIMO."
    ],
    "producto": "Preguntas de las cápsulas respondidas."
  },
  "les-m11-ps": {
    "objetivo": "Sostener lo aprendido con casos cortos de todos los módulos.",
    "tareas": [
      "Resuelva la práctica de la semana sin consultar.",
      "Lea la explicación de las que falló y vuelva a la lectura de ese módulo."
    ],
    "producto": "Práctica semanal resuelta."
  },
  "les-m11-s1": {
    "objetivo": "Entrenar el ritmo y la resistencia de la prueba real con 100 preguntas.",
    "tareas": [
      "Reserve un espacio sin interrupciones y presente el simulacro completo.",
      "Al terminar, revise sus resultados por componente.",
      "Escoja las dos competencias más débiles y vuelva a sus módulos."
    ],
    "producto": "Resultado del simulacro general por componente."
  },
  "les-m11-s2": {
    "objetivo": "Entrenar el ritmo y la resistencia de la prueba real con 100 preguntas.",
    "tareas": [
      "Reserve un espacio sin interrupciones y presente el simulacro completo.",
      "Al terminar, revise sus resultados por componente.",
      "Escoja las dos competencias más débiles y vuelva a sus módulos."
    ],
    "producto": "Resultado del simulacro general por componente."
  },
  "les-m12-area": {
    "objetivo": "Estudiar el saber de su área y cómo enseñarlo, con los casos propios de su cargo.",
    "tareas": [
      "Elija el área a la que aspira. Queda guardada en su cuenta y puede cambiarla.",
      "Haga el recorrido completo de su ruta: entrada, distinciones, lectura, taller y salida."
    ],
    "producto": "Ruta de su área terminada."
  }
}
