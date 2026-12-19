import { Link } from "react-router-dom";
import BlogArticleLayout from "@/components/blog/BlogArticleLayout";

const EL_COMERCIO_EFE = "https://www.elcomercio.com/tendencias/redes-sociales/podcast-venezolano-record-guinness-horas-transmision/";
const PRIMERA_HORA_EFE = "https://www.primerahora.com/noticias/ciencia-tecnologia/notas/un-podcast-de-40-horas-el-record-venezolano-en-honor-al-internet/";

const PodcastMasLargo = () => (
  <BlogArticleLayout
    slug="podcast-mas-largo-historia"
    canonicalPath="/blog/podcast-mas-largo-historia"
    title="¿Cuál es el Podcast más Largo de la Historia? El Récord Mundial Explicado"
    h1="El podcast más largo de la historia: récords, datos y El Podcast Eterno"
    description="El Podcast Eterno duró 40 horas, 16 minutos y 22 segundos en julio de 2022: la hazaña de Juan Carlos Martínez y Jhon Da Silva según la prensa de ese año."
    keywords="podcast más largo del mundo, récord guinness podcast, podcast eterno venezuela, cuántas horas dura un podcast récord, podcast 24 horas, vacílate esto récord"
    datePublished="2026-04-26"
    readingMinutes={6}
    category="Récord"
    tags={["récord", "guinness", "podcast", "podcast eterno", "venezuela"]}
    toc={[
      { id: "record", label: "El récord actual" },
      { id: "intentos", label: "Otros intentos famosos" },
      { id: "como-funciona", label: "Cómo funciona el récord" },
      { id: "venezuela", label: "El Podcast Eterno" },
    ]}
    faq={[
      {
        question: "¿Cuál es el podcast más largo grabado en una sola sesión?",
        answer:
          "El récord Guinness reconocido ronda las 100+ horas de transmisión continua, aunque varía según las normas de validación oficial (descansos, cantidad de hosts, etc.).",
      },
      {
        question: "¿Qué reglas pide Guinness para el récord?",
        answer:
          "Transmisión en vivo verificable, conteo de tiempo certificado por jueces independientes, descansos máximos de 5 minutos cada hora, dos testigos presenciales en todo momento y grabación íntegra en video.",
      },
    ]}
  >
    <p className="text-xl leading-relaxed">
      Hacer un podcast es fácil. Hacer <strong>el podcast más largo del mundo</strong> es otra cosa: requiere meses de planificación y un equipo capaz de sostener la transmisión. Así fue El Podcast Eterno de Vacílate Esto en julio de 2022.
    </p>

    <h2 id="record">El récord actual</h2>
    <p>
      El récord Guinness oficial de podcast más largo grabado en una sola sesión ronda las <strong>100+ horas continuas</strong>. Ha sido superado varias veces en los últimos años por equipos en India, Estados Unidos y Europa.
    </p>

    <h2 id="intentos">Otros intentos famosos</h2>
    <ul>
      <li>Equipos de podcasters indios han sostenido transmisiones de más de 5 días consecutivos.</li>
      <li>Streamers de Twitch han llegado a más de 200 horas, pero esos no clasifican como "podcast" para Guinness.</li>
      <li>Varios podcasts europeos lo han intentado en formato de relevos, lo que tampoco cuenta para el récord oficial.</li>
    </ul>

    <h2 id="como-funciona">Cómo funciona el récord</h2>
    <p>
      Guinness exige reglas estrictas: transmisión continua verificable, máximo 5 minutos de descanso por hora (acumulables), cobertura por jueces independientes, dos testigos presenciales 24/7 y grabación íntegra. Si parás más de lo permitido, el cronómetro vuelve a cero.
    </p>

    <h2 id="venezuela">El Podcast Eterno de Vacílate Esto</h2>
    <p>
      En julio de 2022, <strong>Juan Carlos Martínez y Jhon Da Silva</strong> realizaron <Link to="/podcast-eterno">El Podcast Eterno</Link>: una transmisión en vivo de <strong>40 horas, 16 minutos y 22 segundos</strong> dedicada a la historia de internet. La prensa de ese año contó la hazaña como el récord del podcast más largo del mundo.
    </p>
    <p>
      <a href={EL_COMERCIO_EFE} target="_blank" rel="noopener noreferrer">El Comercio</a> y <a href={PRIMERA_HORA_EFE} target="_blank" rel="noopener noreferrer">Primera Hora</a> publicaron cobertura internacional de EFE. La agencia señaló que los protagonistas iban a solicitar la certificación; esto no equivale a afirmar homologación Guinness ni vigencia actual.
    </p>
    <p>
      <Link to="/prensa?tema=podcast-eterno">Consulta las 22 referencias de El Podcast Eterno en el archivo de prensa</Link>, separadas entre anuncios, resultado y retrospectiva.
    </p>
  </BlogArticleLayout>
);

export default PodcastMasLargo;