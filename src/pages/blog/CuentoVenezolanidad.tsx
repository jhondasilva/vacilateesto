import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import BlogArticleLayout from "@/components/blog/BlogArticleLayout";
import EditorialBlocks from "@/components/EditorialBlocks";
import NotFound from "@/pages/NotFound";
import {
  CUENTOS, cuentoBySlug, cuentoJsonLd, cuentoPath, episodePath, GUIDE, minuteLabel, VENEZOLANIDAD_CATEGORY, VENEZOLANIDAD_DATE,
  VENEZOLANIDAD_PATH, youtubeAt,
} from "@/data/venezolanidad";

/** Un cuento de la guía de venezolanidad: el texto vive en src/data/venezolanidad.ts. */
const CuentoVenezolanidad = ({ slug }: { slug: string }) => {
  const cuento = cuentoBySlug(slug);
  if (!cuento) return <NotFound />;
  const others = CUENTOS.filter((c) => c.slug !== cuento.slug);
  return (
    <BlogArticleLayout
      slug={cuento.slug}
      canonicalPath={cuentoPath(cuento.slug)}
      title={cuento.seoTitle}
      h1={cuento.h1}
      description={cuento.description}
      keywords={cuento.keywords}
      datePublished={VENEZOLANIDAD_DATE}
      readingMinutes={cuento.minutes}
      category={VENEZOLANIDAD_CATEGORY}
      tags={cuento.tags}
      toc={cuento.blocks.flatMap((b) => ("h2" in b ? [{ id: b.id, label: b.h2 }] : []))}
      editorialAuthor
    >
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(cuentoJsonLd(cuento))}</script>
      </Helmet>
      <EditorialBlocks blocks={cuento.blocks} leadClass="text-xl leading-relaxed" />

      <blockquote data-testid="pregunta-sobremesa">
        <p>{cuento.question}</p>
      </blockquote>

      <h2 id="fuentes">De dónde sale este cuento</h2>
      <ul>
        {cuento.sources.map((s) => (
          <li key={s.videoId}>
            <Link to={episodePath(s.videoId)}>{s.title}</Link>, publicado el {s.published}.{" "}
            <a href={youtubeAt(s.videoId, s.start)} target="_blank" rel="noopener noreferrer">
              Ver en YouTube desde el minuto {minuteLabel(s.start)}
            </a>
            .
          </li>
        ))}
      </ul>
      <p>
        El texto resume esos tramos con palabras nuestras y no lleva citas textuales. La transcripción de cada episodio es automática y
        puede tener errores.
      </p>

      <h2 id="mas-cuentos">Más cuentos para la sobremesa</h2>
      <ul>
        {others.map((c) => (
          <li key={c.slug}><Link to={cuentoPath(c.slug)}>{c.h1}</Link></li>
        ))}
        <li><Link to={VENEZOLANIDAD_PATH}>{GUIDE.h1}</Link></li>
      </ul>
    </BlogArticleLayout>
  );
};

export default CuentoVenezolanidad;
