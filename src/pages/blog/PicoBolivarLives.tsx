import BlogArticleLayout from "@/components/blog/BlogArticleLayout";

const PicoBolivarLives = () => (
  <BlogArticleLayout
    slug="pico-bolivar-en-vivo-numeros-lives"
    canonicalPath="/blog/pico-bolivar-en-vivo-numeros-lives"
    title="La subida al Pico Bolívar en vivo: los números de los lives"
    h1="La subida al Pico Bolívar en vivo: los números de los lives de Podcast en la Cumbre"
    description="Nueve días en vivo, 28 lives y más de 384 mil visualizaciones en TikTok: así se siguió la ruta de Podcast en la Cumbre al Pico Bolívar en noviembre de 2026."
    keywords="Podcast en la Cumbre en vivo, lives Pico Bolívar, TikTok live Venezuela, Vacílate Esto, audiencia, noviembre 2026"
    datePublished="2026-12-01"
    readingMinutes={4}
    category="Comunidad"
    tags={["Podcast en la Cumbre", "Pico Bolívar", "lives", "TikTok", "comunidad", "Vacílate Esto"]}
    toc={[
      { id: "dia-a-dia", label: "Día a día" },
      { id: "tiktok", label: "El cierre en TikTok" },
      { id: "mes", label: "El mes completo" },
      { id: "fuente", label: "De dónde salen estos números" },
    ]}
    faq={[
      {
        question: "¿Cuántas personas siguieron en vivo la subida al Pico Bolívar?",
        answer: "Según lo que publicamos durante la ruta, más de 150.000 personas pasaron por los lives de Vacílate Esto hasta el día de la cumbre.",
      },
      {
        question: "¿Cuántos lives hizo Vacílate Esto en la expedición?",
        answer: "En TikTok fueron 28 lives en nueve días, con más de 384 mil visualizaciones, desde Mérida hasta la cumbre y de vuelta.",
      },
    ]}
  >
    <p className="text-xl leading-relaxed">
      Uno de los grandes objetivos del viaje al <strong>Pico Bolívar</strong> era compartirlo en vivo. Queríamos que la gente subiera con nosotros, tramo a tramo, y así fue. Estos son los números de esas transmisiones, tal como los fuimos publicando.
    </p>

    <h2 id="dia-a-dia">Día a día</h2>
    <ul>
      <li><strong>Jueves 19 de noviembre:</strong> más de 53 mil personas pasaron por el live en el primer trayecto de la ruta.</li>
      <li><strong>Viernes 20:</strong> más de 110.000 personas, más del doble que el día anterior, cuando llegamos al Refugio Albornoz, la base de la cumbre.</li>
      <li><strong>Sábado 21:</strong> día de cumbre, con más de 150.000 personas en los lives a lo largo de la ruta.</li>
    </ul>
    <p>
      Antes de salir a la montaña hubo que resolver algo básico: la cuenta desde la que íbamos a transmitir necesitaba 1.000 seguidores para poder hacer lives. Lo pedimos camino a Los Nevados y la comunidad respondió.
    </p>

    <h2 id="tiktok">El cierre en TikTok</h2>
    <p>Al bajar hicimos el balance de TikTok, que fue la casa de la transmisión:</p>
    <ul>
      <li><strong>Nueve días en vivo</strong>, desde Mérida hasta la cumbre y de vuelta.</li>
      <li><strong>28 lives</strong>.</li>
      <li><strong>Más de 384 mil visualizaciones</strong>.</li>
    </ul>
    <p>
      Gracias por cada comentario, cada me gusta y cada minuto. Esta cumbre fue de todos.
    </p>

    <h2 id="mes">El mes completo</h2>
    <p>
      La expedición empujó todo noviembre. Según Metricool, el mes cerró con <strong>4,23 millones de impresiones</strong> (+19,3% frente a octubre), <strong>106.740 interacciones</strong> y <strong>666 publicaciones</strong> entre todas las redes. La publicación con más alcance del mes fue sobre la cumbre, con cerca de 60 mil impresiones y más de 900 comentarios en Instagram.
    </p>
    <p>
      El balance del año está en <a href="/blog/numeros-vacilate-esto-2026">los números de Vacílate Esto en 2026</a>, y la crónica de la ruta, en <a href="/blog/podcast-en-la-cumbre-pico-bolivar-cronica">este artículo</a>.
    </p>

    <h2 id="fuente">De dónde salen estos números</h2>
    <p>
      Las cifras de los lives son las que publicamos en nuestras redes durante la ruta y en el cierre de TikTok; cuentan personas que pasaron por las transmisiones y visualizaciones, tal como las muestra la plataforma. Las del mes vienen del informe de Metricool de noviembre de 2026. Si eres marca y quieres saber más, revisa <a href="/podcast-en-la-cumbre">Podcast en la Cumbre</a> o nuestro <a href="/media-kit">media kit</a>.
    </p>
  </BlogArticleLayout>
);

export default PicoBolivarLives;
