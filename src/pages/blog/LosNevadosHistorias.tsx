import BlogArticleLayout from "@/components/blog/BlogArticleLayout";

const LosNevadosHistorias = () => (
  <BlogArticleLayout
    slug="los-nevados-merida-historias"
    canonicalPath="/blog/los-nevados-merida-historias"
    title="Los Nevados, Mérida: las historias del pueblo camino al Pico Bolívar"
    h1="Los Nevados, Mérida: las historias que encontramos camino al Pico Bolívar"
    description="La carretera de 59 km, el Camino Real entre los Andes y los Llanos, los hombres de hielo, el abasto del pueblo y los frailejones: lo que aprendimos en Los Nevados."
    keywords="Los Nevados Mérida, carretera a Los Nevados, hombres de hielo, frailejón, Pico Bolívar, páramo venezolano, Podcast en la Cumbre"
    datePublished="2026-12-01"
    readingMinutes={6}
    category="Cultura"
    tags={["Los Nevados", "Mérida", "páramo", "frailejón", "Pico Bolívar", "Podcast en la Cumbre"]}
    toc={[
      { id: "carretera", label: "La carretera" },
      { id: "camino-real", label: "Un Camino Real entre Andes y Llanos" },
      { id: "hielo", label: "Los hombres de hielo y el teleférico" },
      { id: "abasto", label: "Hacer mercado en la montaña" },
      { id: "paramo", label: "Frailejones, coloraditos y metros" },
    ]}
    faq={[
      {
        question: "¿Cómo se llega a Los Nevados, en Mérida?",
        answer: "Por una carretera de montaña de 59 kilómetros que tardó 16 años en completarse. Es una ruta exigente.",
      },
      {
        question: "¿Por qué Los Nevados es importante para el montañismo venezolano?",
        answer: "Porque desde ese pueblo salieron pioneros y guías que abrieron camino hacia los grandes picos de la Sierra Nevada, como la ruta de Alfredo Jahn hacia el Pico Humboldt por el Valle del Indio.",
      },
      {
        question: "¿Cuánto crece un frailejón?",
        answer: "Entre 1 y 3 centímetros al año. Uno de 30 centímetros puede tener alrededor de diez años.",
      },
    ]}
  >
    <p className="text-xl leading-relaxed">
      Antes de subir al Pico Bolívar pasamos por <strong>Los Nevados</strong>, un pueblo escondido en las alturas de Mérida. Fuimos por la ruta y nos quedamos con las historias. Estas son las que contamos en noviembre desde allá.
    </p>

    <h2 id="carretera">La carretera</h2>
    <p>
      Para llegar hay que recorrer <strong>59 kilómetros</strong> de carretera de montaña, un camino que tardó <strong>16 años</strong> en completarse. Es una ruta exigente, y cruzarla ya es parte del viaje.
    </p>

    <h2 id="camino-real">Un Camino Real entre Andes y Llanos</h2>
    <p>
      Los Nevados funcionó como un Camino Real que conectaba los Andes con los Llanos. Por sus montañas pasaba el intercambio entre Socopó y Mérida: ganado por hortalizas. Fue tan importante para la región que terminó siendo uno de los primeros pueblos en tener luz eléctrica.
    </p>
    <p>
      También fue punto de partida para los pioneros del montañismo. De aquí salieron quienes abrieron camino hacia los grandes picos, como Alfredo Jahn rumbo al Pico Humboldt, pasando por el Valle del Indio, y guías del pueblo que ayudaron a abrir la ruta al Pico Bolívar.
    </p>

    <h2 id="hielo">Los hombres de hielo y el teleférico</h2>
    <p>
      Los habitantes de Los Nevados subían a los glaciares a buscar hielo para abastecer a Mérida. Los llamaban los <strong>hombres de hielo</strong>, y ese oficio cambió la economía del pueblo.
    </p>
    <p>
      El pueblo también tiene su parte en la historia del teleférico de Mérida. Antes del teleférico de pasajeros hubo uno de carga, que fue el que permitió construirlo.
    </p>

    <h2 id="abasto">Hacer mercado en la montaña</h2>
    <p>
      Nos fuimos hasta el abasto de la señora Mariluz Duarte para entender cómo se hace mercado en un pueblo de alta montaña. Lo que más busca la gente es café, panela y azúcar. La mercancía sube miércoles, viernes y domingo en el transporte. ¿Y si se pide fiado? Se puede, con sus condiciones.
    </p>

    <h2 id="paramo">Frailejones, coloraditos y metros</h2>
    <ul>
      <li><strong>El frailejón</strong> crece apenas entre 1 y 3 centímetros al año. Uno de 30 centímetros puede tener alrededor de diez años. Saquen la cuenta de su edad frailejona.</li>
      <li><strong>El coloradito</strong> vive a más de 3.000 metros, entre frailejones y neblina, y es el árbol que aguanta esas alturas en el páramo.</li>
      <li><strong>La altura del Pico Bolívar</strong> también tiene su historia: de la trigonometría clásica se pasó a los rayos infrarrojos y a los satélites GPS, y por eso hoy se habla de unos 4.978 metros y ya no de 5.007.</li>
    </ul>
    <p>
      Mérida misma cambió de lugar varias veces antes de quedarse en la meseta: su historia arranca en Lagunillas, en 1558.
    </p>
    <p>
      La crónica completa de la subida está en <a href="/blog/podcast-en-la-cumbre-pico-bolivar-cronica">Podcast en la Cumbre llegó al Pico Bolívar</a>. Un aplauso a quienes hacen vida en la montaña y nos abrieron la puerta.
    </p>
  </BlogArticleLayout>
);

export default LosNevadosHistorias;
