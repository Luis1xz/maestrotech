# Videos de los módulos

Motor con el que se hicieron los videos de los módulos 1 y 2 (29 de diciembre de 2026).

1. `extract.js` saca de cada página del curso los guiones, preguntas y casos (`modulos.json`).
2. `guion.py N` arma el texto de cada voz del módulo N, con su tono (ElevenLabs, modelo `eleven_v4`).
3. `cortar.py N respuesta.json` descarga las tomas, las corta por frase y revisa que no haya toses ni palabras cambiadas.
4. `render_mod.sh CLAVE N "escenarios" "Título"` dibuja y une los videos (1920×1080, 25 cuadros por segundo).
5. `gen.py` y `lecciones.py` generan simulacros, guías y la lista de actividades del curso.

- `rig.js`: personajes. `escenas.js`: ocho escenarios. `motor.js`: cámara, gestos, tablero, preguntas y subtítulos.
- En un mismo módulo no se repite escenario.
- Voces: don Albeiro, Mauricio; rectora Carmenza, Nubia; Wílmer, Alejo; profesora Eneida, Yolima.
