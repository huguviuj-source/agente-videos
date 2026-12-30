# El equipo del canal

Pedido de martin (2026-12-30): un equipo que controle las distintas partes del canal, que siempre esté intentando mejorarlo, que sea efectivo y **que no baje la
calidad**. La meta es monetizar. Hay dos grupos: el que cuida el canal (cada semana) y el que hace cada corto (más abajo).

## Quién controla cada parte
| Quién | Qué controla | Cuándo | Qué entrega |
|---|---|---|---|
| **Director** (el agente del día) | calendario, decisiones, reparto, publicación y resumen a martin | todos los días | el corto, o una línea si no hay novedad |
| **Estadísticas** | YouTube y TikTok: cuántos se quedan, segundos vistos, vistas que cuentan, suscriptores | domingo | tabla al día y qué cambió |
| **Comienzos** | el primer segundo y medio de cada corto (`tools/comienzo.py`) | cada borrador | pasa o no pasa |
| **Temas** | qué se comenta en Chile y qué vivió todo el mundo; tres candidatos por cada corto de la semana | martes y domingo | candidatos con puntaje y enlaces |
| **Comunidad** | comentarios: qué piden, qué corrigen, qué los hace reír | jueves | temas y errores; borradores de respuesta |
| **Otros canales** | canales parecidos que ya crecieron: qué cambió y qué se puede aprender | primer domingo del mes | una idea para probar, con evidencia |
| **Animadores y evaluador** | cada corto | lunes, miércoles y viernes | ver "El equipo de cada corto" |

- Los de la semana son agentes de solo lectura, uno por vez, con el modelo más barato que sirva. Los animadores y el evaluador no se recortan.
- Nadie del equipo publica, responde comentarios, cambia el perfil ni gasta plata sin el sí de martin. Del canal ajeno se aprende la idea, nunca se copian guiones, personajes ni imágenes.
- Los números del canal van en la carpeta privada del proyecto (`analisis/`, `evaluaciones.csv`, `mejoras.csv`), nunca en este repositorio, que es público.

## Una mejora por semana
1. El domingo, Estadísticas compara los cortos de la semana con los anteriores y el director elige **una sola** cosa para probar la semana siguiente.
2. Se anota en `mejoras.csv` antes de publicar: qué se cambia, en qué cortos, qué número tiene que moverse y cuánto.
3. Se prueba en 3 cortos o más. Si el número sube, queda como regla en `RETENCION.md`; si no, se saca y se dice. Con menos de 3 cortos no se concluye nada.
4. El lunes, martin recibe el tablero: qué funcionó, qué no, qué se prueba ahora y cuánto falta para la meta.

## Lo que un corto tiene que pasar para publicarse
1. Hechos en 2 fuentes o más. 2. Guion elegido por el evaluador entre tres. 3. `comienzo.py` aprobado. 4. `espectador.py` con 80 o más y nada grave.
5. Evaluador con 70 o más y nada grave. Si falla algo, se arregla; si no se alcanza, ese día no hay corto.

---

# El equipo de cada corto

Pedido de martin (2026-12-23): varios agentes trabajan en cada video, uno aparte lo evalúa, y **la calidad no baja**. Probado ese día con el
corto de Vozinha: el evaluador le puso 67 al video ya terminado, tres animadores rehicieron 16 de sus 20 planos a la vez, con la misma voz.

| Quién | Qué hace | Cuántos |
|---|---|---|
| **Director** (el agente que lleva el corto) | tema, hechos, guion, voz, cortes, elenco, reparto, junta las partes, corrige y decide | 1 |
| **Evaluador** (agente nuevo cada vez, sin saber cómo se hizo) | sigue `EVALUADOR.md` en tres momentos: guion, borrador y video final | 1 por momento |
| **Animadores** (en paralelo) | cada uno hace 5 a 7 planos completos: escenario, objetos, gestos, cámara y efectos de sonido | 3 |

La animación, los cortes y la cámara de un plano los hace la misma persona: todo sigue a la voz y separarlo los desordena. Lo que se reparte
son planos, nunca tareas ("tú la cámara, tú las caras").

## Paso a paso
1. **Guion.** El director prepara tres candidatos (los tres temas con más puntaje, con primera frase y resumen) y un evaluador nuevo los ordena y revisa el
   ganador (`EVALUADOR.md`, momento 1). El director escribe el guion final y cambia lo que haga falta ANTES de gastar créditos de voz.
2. **Fotos.** Si sale una persona real, el director mira 3 a 5 fotos de prensa suyas (Infobae y Wikimedia están permitidas) y anota pelo, barba, tono de piel,
   ropa y número de ESE día, y si era de día o de noche. Las fotos solo se miran: nunca se copian al repositorio. Con eso define el personaje en `base.js`.
3. **Voz** (como siempre, ver `AGENTE.md`).
4. **Base y reparto.** El director copia `cortos/_pruebas/equipo/` como punto de partida: `base.js` (elenco, cortes `C`, tiempos por palabra), `story.js` (solo junta) y un
   `parteN.js` por animador. Reparte los planos por escenario, para que nadie construya dos veces lo mismo, y con cargas parecidas.
   A cada animador le escribe: sus planos con las palabras y cuadros exactos, qué tiene que pasar en cada uno, qué emoción, qué objeto se luce, y las reglas de abajo.
5. **Animan a la vez.** Tres agentes en la misma respuesta, cada uno en su propia copia de `cortos/` (`cp -r cortos /tmp/equipo/N/`).
6. **Junta.** El director copia cada `parteN.js`, corre `comienzo.py` (cuadros 0 a 60), hace el borrador completo (`paso6`) y corre `espectador.py`. Mira que un mismo personaje se vea igual en todas las partes,
   que los cortes calcen y que nada de una parte aparezca en los planos de otra.
7. **Borrador al evaluador** (agente nuevo, momento 2). Con `arreglar`, el director corrige primero lo grave. Máximo dos vueltas.
8. **Subir** `story.js` con todas las partes. Cuando sale el release, **video final a otro evaluador nuevo** (momento 3).
9. **Anotar** la nota en `/mnt/project-files/agente-videos/evaluaciones.csv` (privado, no va al repositorio). Las vistas reales se agregan después (ver "Medir" en `RETENCION.md`).

## Reglas para cada animador (cópialas en su encargo)
- Escribe SOLO tu `parteN.js`. No toques `base.js`, `story.js`, la voz ni el motor. Si te falta algo del motor, constrúyelo en tu parte y dilo al entregar.
- Lee `base.js`, y en `MOTOR.md` cámara, gestos, caras, brazos y objetos realistas. Personajes dibujados planos; objetos 3D muy realistas; sin escudos ni marcas.
- Cuadro vertical: caras y objetos importantes en el 60 % de arriba, nada importante cortado, personaje principal de al menos un tercio del alto,
  letreros completos o fuera de cuadro.
- Siempre pasa algo: un gesto con anticipación y remate, cámara con intención, nada quieto más de 1,5 s. Las manos tocan de verdad lo que agarran.
- Todo sale del cuadro `f`: sin estado guardado ni azar sin semilla. En los cortes, `Math.max(0, f - inicio)`.
- Prueba con `node render.mjs <slug> /tmp/fN "…" --scale 0.4` (máximo 8 cuadros por vez, sin `--procs`: el computador se comparte) y mira la hoja. Antes de entregar,
  revisa cada plano tuyo cada 8 cuadros. Unas 6 rondas de prueba.
- Una persona real se dibuja con respeto y nunca "habla".
- Entrega en pocas líneas: qué hiciste en cada plano, qué quedó flojo y qué supuesto tomaste.

## Encargo al evaluador (texto exacto)
> Eres el evaluador independiente de un corto animado. Lee `<ruta>/EVALUADOR.md` y síguela al pie de la letra. Es una evaluación de "Momento N". El material está
> en `<carpeta>`. Abre las hojas en orden, una por una, anotando lo de cada una antes de abrir la siguiente. No leas ningún otro archivo, ni memoria, web o git.
> Escribe el JSON en `<salida>.json` y responde solo con ese JSON.

La carpeta se arma con `python3 tools/hoja_evaluador.py <video o borrador> <carpeta> --words <words.json>` y lleva un nombre neutro. No le cuentes qué cambiaste ni qué nota esperas.

## Cuando no alcanza el tiempo o el plan
La calidad manda: primero se atrasa la publicación, después se usan menos animadores (el director hace esos planos). El evaluador no se salta nunca.
