- [x] Crear página editorial /fali
- [x] Añadir FALI al menú
- [x] Añadir sección FALI en Home
- [x] Añadir imágenes y carrusel
- [x] Actualizar sitemap y metadatos
- [x] Verificar escritorio, móvil y build
- [x] Actualizar reconocimientos 2026 en inicio, premios y media kit web
- [x] Distinguir notas históricas de los resultados finales y verificar la vista
- [x] Completar logos oficiales y presentación compartida en dashboards, sin cambios de datos ni publicación
- [x] Verificar diff, controles relevantes y logos en escritorio y móvil mediante fixture aislado
- [x] Corregir copy, SEO y memoria de Podcast en la Cumbre sin publicar ni alterar otros proyectos
- [x] Regenerar descargables correspondientes y revisar PDFs históricos/ZIP sin borrar archivos
- [x] Verificar textos, lint, compilación, vista y estado publicado; conservar GA4 y Search Console
- [x] Actualizar posicionamiento a sistema de contenidos en sitio, SEO, plantillas y memoria; retirar radio
- [x] Verificar rutas, textos y vistas; entregar inventario y dudas sin publicar
- [x] Sustituir el dominio antiguo de El Patio y verificar enlaces, descargas y plantillas sin otros cambios
- [x] Crear /en/fali con manifiesto completo, arte original y navegación ES/EN; preservar cambios ajenos
- [x] Verificar idiomas, metadatos, controles y tamaños; entregar diff FALI sin publicar ni desplegar
- [x] Corregir la explicación inglesa a Useless Latency manteniendo Inútil y verificar ambos idiomas sin publicar
- [x] Auditoría SEO/medición/accesibilidad: GA4 y Metricool únicos, metadatos por ruta, fichas de episodio, sitemap/robots, eventos de formularios, lazy load (sin publicar)
- [ ] Desplegar sitemap-videos y episodes-feed y publicar — espera revisión del usuario y panel GA4
- [x] Incorporar los cuatro resultados oficiales CIMA 2026 a premios y su banner; verificar móvil/escritorio sin publicar
- [x] Implementar pestañas P.A.N. y filtros, deduplicación y nulos con datos almacenados, sin configurar fechas del split
- [x] Verificar partición, consolidación y preview seguro con fixtures; auditar cobertura y antigüedad sin refresh
- [ ] Certificar cobertura exhaustiva del cuarto split — pendiente de validación de cobertura, no de fechas
- [x] Corregir criterio P.A.N. a #PeloticaDeGoma o @peloticadegomave exactos; comprobar regresiones y auditar archivo automático sin revertir cambios ajenos
- [x] Ajustar únicamente P.A.N.: preset confirmado, fechas independientes, tokens Unicode, ocho revisiones Cumbres, universo/redes explícitos; probar y auditar SELECT sin publicar
- [x] Corregir exclusivamente coherencia de fechas Caracas/redes/anexos PDF y cobertura General; probar y descargar evidencia sin publicar

- [x] Ampliar biografías y enlaces personales, conectar identidades JSON-LD y añadir notas editoriales en las dos guías, sin desplegar
- [x] Comprobar páginas públicas, enlaces, móvil y build del cambio editorial; YouTube limita la comprobación externa del video (HTTP 429)

- [x] Sala de prensa /prensa con los 43 enlaces, cronología /historia y /premios ampliado; navegación, footer, sitemap y datos estructurados, sin desplegar
- [x] Verificar build, pruebas, conteos y enlaces de las tres secciones en escritorio y móvil
- [x] Ampliar el archivo a 58 enlaces y destacar las 22 referencias de El Podcast Eterno con fases y republicaciones EFE
- [x] Actualizar /historia y las dos páginas dedicadas; probar conteos, enlaces internos, vistas y compilación sin desplegar
- [x] Incorporar 17 fuentes de radio y televisión, llegar a 75 enlaces en 44 dominios y distinguir formatos y circuitos
- [x] Conectar /historia con Radio y televisión; actualizar pruebas y verificar filtros, móvil y compilación sin desplegar
- [x] Publicar /observatorio edición 01 con dataset, CSV, lectura editorial, SEO y enlaces desde blog, footer y guías
- [x] Verificar cálculos, descarga, tabla, JSON-LD, enlaces internos, móvil y compilación sin tocar BD ni desplegar

- [x] Auditoría SEO técnica: quitar canonical global de index.html, alinear Person estático, revisar robots, sitemaps, enlaces y JSON-LD
- [x] Directorio /invitados con 23 fichas, búsqueda y enlaces cruzados con episodios; acceso desde footer
- [x] Transcripciones estáticas de 298 episodios en /episodios/:videoId, archivo /episodios, HTML inicial estático en build, sitemap y pruebas
- [ ] Tras publicar: confirmar que el hosting sirve el HTML estático de /episodios/:videoId y /invitados/:slug sin redirección — espera la publicación del usuario
- [ ] Decidir si se restringe la lectura anónima de yt_transcript_chunks (hoy pública, incluida la columna embedding) — espera decisión del usuario
- [x] Regenerar transcripciones cuando haya episodios nuevos (node scripts/transcripts/build-transcripts.mjs) — espera nuevos episodios


- [x] Observatorio edición 02: 50 fichas, métricas, filtro, visualización, CSV y SEO; preservar edición 01 íntegra
- [x] Verificar descarga, móvil, regresiones y build estático de invitados/transcripciones sin modificarlos ni desplegar

## Monitor GEO privado (/admin/geo)
- [x] Tablas privadas, 20 preguntas fijas, 80 celdas por mes, historial y apertura mensual automática.
- [x] Tablero, editor de celdas, detección automática, CSV, enlace en administración.
- [x] Recolección por API preparada; pendiente de claves OPENAI_API_KEY, GEMINI_API_KEY, ANTHROPIC_API_KEY y PERPLEXITY_API_KEY (las aporta el usuario).

## Temas SEO/GEO y buscador
- [x] Regenerar transcripciones estáticas desde yt_transcript_chunks (episodios públicos disponibles con texto).
- [x] /temas y páginas estáticas por tema con evidencia (marketing de influencia y otros), enlaces, canonical, sitemap, schema y HTML inicial.
- [x] Sinónimos y errores comunes en el buscador con acceso al tema o invitado canónico.
- [x] Pasajes verificables en /invitados/valentina-quintero y demás perfiles con evidencia.
- [x] Verificar build, móvil, enlaces y pruebas; guardar sin desplegar.

## Actualización automática de YouTube (/buscador)
- [x] Catálogo del canal oficial con paginación completa, sincronización diaria, reconciliación semanal y acceso protegido; reconciliación ejecutada (1.777 → 2.069 videos).
- [x] Importador administrativo de subtítulos VTT/SRT, worker local de respaldo, cobertura en el panel de salud y transcripciones nuevas visibles en /episodios.
- [ ] Cargar subtítulos de los 2 episodios largos y 611 shorts pendientes — el servidor no puede leerlos de YouTube; espera archivos del usuario o corridas del worker local.

## SEO/GEO automático de todo el archivo
- [x] Generador reproducible: temas detectados en todas las transcripciones, pasajes con extractos literales y anclas por episodio, preguntas con continuación, relaciones en ambos sentidos y Shorts por tema.
- [x] HTML inicial, schema, sitemap, buscador, invitados, comando único de regeneración, documentación y pruebas con muestra aleatoria.
- [ ] Tras cargar subtítulos nuevos: correr `bun run archive:refresh` y publicar — espera nuevos textos y la publicación del usuario.


- [x] Reposicionar como marca venezolana de entretenimiento y cultura; portada reordenada; /biblioteca con 9 temas; negocio y métricas en Media Kit (sin publicar)
- [x] Verificar build, prerender y sitemap de /biblioteca y sus 9 rutas, llms.txt sin Fun Educaitment, comedia, menús, enlaces y pruebas; conservar los 623 fragmentos
- [ ] Decidir la cifra única de impresiones (54,98M por cuentas o 21,56M por publicaciones) y la fuente de las cifras de Guerra de Comerciales — espera a Jhon
- [ ] Regenerar los PDF del Media Kit y actualizar funciones del servidor (feed de episodios, blog automático) con el nuevo posicionamiento — espera autorización, implica desplegar
- [ ] Actualizar /podcast-en-la-cumbre, que aún describe el Pico Bolívar como plan — espera texto de Jhon

- [x] Biblioteca de Vacílate Esto: rutas, navegación, buscador, sitemap y HTML inicial de las 25 fichas; compilación y vistas
- [x] Gastronomía, viajes y deportes en la presentación de la marca y accesos en la biblioteca
- [ ] Fichas propias de gastronomía, viajes y deportes — espera el detalle del pedido en cola, que no llegó al chat
- [x] Formatos reales de YouTube (episodios largos, Shorts, transmisiones en vivo) en la biblioteca — confirmar con el usuario si el pedido en cola pedía algo más

## Navegación por formatos del canal
- [x] Separar temas y diez formatos confirmados en biblioteca y home; listas de apoyo aparte.
- [x] Verificar enlaces oficiales, HTML inicial, pruebas, escritorio, móvil y compilación final; guardar sin publicar.

## SEO y GEO · 21/12/2026
- [x] Monitor GEO v2 independiente: 50 preguntas, 4 plataformas, tres señales, cobertura y cuota, exportación e importación validada
- [x] Ocho páginas de formato con videos de la lista oficial, perfiles de Juan y Jhon, HTML inicial, sitemap, canonical y llms
- [x] Cola editorial interna hacia 150 fichas (165 candidatos, control humano)
- [ ] Abrir el primer periodo del Monitor GEO v2 y cargar respuestas — lo hace Jhon (no se ejecutan consultas de pago sin su orden)
- [ ] Leer Search Console — espera que una cuenta con vacilateesto.com verificado esté conectada
- [ ] Decidir qué hacer con los enlaces entrantes de baja calidad detectados (desautorizar es decisión y gestión de Jhon)
- [ ] HTML inicial propio para /hosts, /historia, /prensa, /premios y artículos del blog — espera decisión de Jhon
- [ ] Revisar y aprobar candidatos de la cola editorial — espera al editor


## Ocho artículos editoriales · 29/12/2026
- [x] Redactar ocho artículos originales con pasajes reales, fuentes diferenciadas y precios documentados.
- [x] Integrar rutas, blog, buscador, sitemap, HTML inicial y copia de artículos del RSS.
- [x] Verificar pruebas, compilación, enlaces y vista previa en escritorio/móvil.
- [x] RSS preparado para anunciar los ocho solo cuando detecte sus páginas publicadas; hasta entonces conserva los artículos anteriores.
- [x] Verificación de Google adicional, medición propia agregada (web-collect), panel /dashboard/admin/rendimiento-web, generador UTM y botones de compartir del blog; sin publicar
- [ ] Mencionar la medición propia en /privacidad — espera confirmación del usuario sobre el texto
