# Índice temático del archivo (SEO/GEO)

Todo lo que el sitio muestra sobre temas, pasajes, preguntas y relaciones entre
episodios sale de un generador reproducible. No usa servicios externos ni de pago,
no escribe en la base y no genera texto: solo ordena y recorta lo que ya está en
las transcripciones automáticas.

## Poner al día el archivo (videos o subtítulos nuevos)

```bash
bun run archive:refresh      # o: node scripts/seo/regenerate-archive.mjs
```

Hace tres cosas en orden:

1. `scripts/transcripts/build-transcripts.mjs` — transcripciones estáticas de episodios
   largos públicos y disponibles (lee la base: solo texto y tiempos).
2. `scripts/seo/build-shorts-index.mjs` — índice mínimo de Shorts con texto
   (`scripts/seo/data/shortsIndex.json`): id, título, fecha, duración y extractos breves
   con su marca de tiempo. El texto completo se usa en memoria y no se guarda.
3. `scripts/seo/build-archive.mjs` — temas, pasajes, preguntas, relaciones y el bloque de
   temas de `public/sitemap.xml`. Solo lee archivos del proyecto.

Los pasos 1 y 2 necesitan acceso de lectura a la base (variables `PG*`). El paso 3 se
puede correr solo con `bun run archive:build`, por ejemplo después de cambiar el léxico.

Después: `bun test` y publicar. Las páginas estáticas se escriben al compilar
(`scripts/seo/staticPagesPlugin.ts`) a partir de los archivos generados.

### Relación con la actualización automática

- El catálogo de YouTube se actualiza solo en el servidor (diario y semanal).
- Un episodio largo que recibe texto aparece de inmediato en `/episodios` con su
  transcripción, leída en vivo. Su índice de pasajes, sus temas y su HTML inicial
  aparecen al correr `archive:refresh` y publicar: el sitio es estático y una tarea
  programada del servidor no puede recompilarlo.

## Qué se genera

| Archivo | Contenido |
|---|---|
| `public/archivo/episodios/<id>.json` | pasajes (tiempo, titular, extracto literal, tema), preguntas con lo que sigue, temas y episodios relacionados |
| `public/archivo/temas/<slug>.json` | extracto por episodio, más episodios, shorts relacionados, temas relacionados |
| `src/data/archiveTopics.json` | lista de temas publicados con sus variantes de búsqueda y episodios |
| `scripts/seo/data/coverage.json` | cobertura exacta por tipo |
| `public/sitemap.xml` | bloque de temas (conserva fechas existentes, no inventa nuevas) |

Estos archivos no se editan a mano: `tests/archive.test.ts` falla si no coinciden con
lo que produce el generador.

## Reglas (en `archiveAnalysis.mjs`, constante `LIMITS`)

- **Tramo sobre un tema**: nombra un término central del tema y al menos otro término
  distinto. Anotaciones como `[música]` y oraciones repetidas en tres o más episodios
  (cuñas, despedidas) no cuentan; tampoco el primer y el último tramo de un episodio largo.
- **Episodio en un tema**: al menos 2 tramos y el 3 % de sus tramos. Máximo 8 temas por episodio.
- **Tema publicado**: al menos 5 episodios. Los que no llegan quedan en `coverage.json`
  (`withheld`) y no tienen página.
- **Pasajes por episodio**: uno por tema y, hasta completar 6, tramos donde se concentran
  términos propios del episodio. Un tramo y un titular se usan una sola vez.
- **Extractos**: texto literal, 22 a 55 palabras (40 en Shorts); los cortes se marcan con «…».
- **Preguntas**: solo si aparecen completas (`¿…?`), con una continuación de 18 a 60
  palabras que retoma la pregunta y aporta algo más. Máximo 4 por episodio.
- **Relaciones**: episodios por temas compartidos y términos propios, siempre en ambos
  sentidos; temas por episodios en común.

## Ampliar los temas

Los temas viven en `topicLexicon.mjs`. Cada uno agrupa sus sinónimos para que no haya
dos páginas por la misma idea. Para ver qué términos recurrentes todavía no tienen tema:

```bash
node scripts/seo/build-archive.mjs --descubrir
```

Agrega el tema (o suma el término a uno existente), corre `bun run archive:refresh`
y revisa `coverage.json`. Los temas con pasajes revisados a mano siguen en
`src/data/topics.ts` y se combinan con los detectados en `src/data/archive.ts`.

## Biblioteca digital de la venezolanidad

`npm run biblioteca:build` (o `node scripts/seo/build-biblioteca.mjs`) regenera los fragmentos de `/biblioteca` a partir de las mismas transcripciones versionadas y del índice mínimo de Shorts. Córrelo después de `archive:refresh` cuando haya episodios nuevos.

- Léxico de los nueve temas: `scripts/seo/bibliotecaLexicon.mjs` (términos centrales, de contexto y exclusiones).
- Curaduría: un tramo entra si nombra un término central y contexto suficiente, y el extracto mismo nombra el tema; se omiten transmisiones en vivo y jornadas; máximo 3 tramos por episodio.
- Salidas (no se editan a mano): `public/biblioteca/<slug>.json` y `src/data/bibliotecaIndex.json`.
- `node scripts/seo/build-biblioteca.mjs --muestra` imprime los primeros fragmentos por tema para revisarlos.
- Los textos de introducción y los artículos relacionados están en `src/data/biblioteca.ts`.

## Formatos del canal y cola editorial

```bash
node scripts/seo/build-format-videos.mjs   # videos reales de cada lista oficial (YOUTUBE_API_KEY + lectura de la base)
node scripts/seo/build-ficha-queue.mjs     # cola interna de candidatos a ficha (solo archivos del proyecto)
```

- `build-format-videos.mjs` escribe `src/data/formatVideos.json` (los 24 más recientes por lista, para las páginas
  de formato) y `scripts/seo/data/formatMembership.json` (pertenencia completa, uso interno). La pertenencia sale
  solo de la lista oficial, nunca del título o el tema.
- `build-ficha-queue.mjs` escribe `scripts/seo/data/fichaQueue.json`: Cuentos reales que aún no alimentan una
  ficha, con extracto literal, área y ámbito sugeridos y estado `pendiente`. No redacta ni publica. Conserva el
  estado y las notas que una persona haya puesto. Una ficha solo existe cuando se escribe en `src/data/fichas.ts`.

