import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import BlogArticleLayout from "@/components/blog/BlogArticleLayout";
import NotFound from "@/pages/NotFound";
import {
  articuloBySlug, articuloJsonLd, articuloPath, ARTICULOS_DATE, ARTICULOS_TRANSCRIPT_NOTE, type ArticleBlock,
} from "@/data/blogArticulos";
import { episodePath, minuteLabel, youtubeAt, type Inline } from "@/data/venezolanidad";

const Part = ({ part }: { part: Inline }) => {
  if (typeof part === "string") return <>{part}</>;
  if ("em" in part) return <em>{part.em}</em>;
  return part.href.startsWith("/")
    ? <Link to={part.href}>{part.t}</Link>
    : <a href={part.href} target="_blank" rel="noopener noreferrer">{part.t}</a>;
};
const Parts = ({ parts }: { parts: Inline[] }) => <>{parts.map((p, i) => <Part key={i} part={p} />)}</>;

const Blocks = ({ blocks }: { blocks: ArticleBlock[] }) => (
  <>
    {blocks.map((b, i) => {
      if ("h2" in b) return <h2 key={b.id} id={b.id}>{b.h2}</h2>;
      if ("ul" in b) return <ul key={i}>{b.ul.map((li, j) => <li key={j}><Parts parts={li} /></li>)}</ul>;
      return <p key={i} className={i === 0 ? "text-xl leading-relaxed" : undefined}><Parts parts={b.p} /></p>;
    })}
  </>
);

/** Artículo editorial del blog: el texto vive en src/data/blogArticulos.ts. */
const ArticuloEditorial = ({ slug }: { slug: string }) => {
  const a = articuloBySlug(slug);
  if (!a) return <NotFound />;
  return (
    <BlogArticleLayout
      slug={a.slug}
      canonicalPath={articuloPath(a.slug)}
      title={a.seoTitle}
      h1={a.h1}
      description={a.description}
      keywords={a.keywords}
      datePublished={ARTICULOS_DATE}
      readingMinutes={a.minutes}
      category={a.category}
      tags={a.tags}
      toc={a.blocks.flatMap((b) => ("h2" in b ? [{ id: b.id, label: b.h2 }] : []))}
      editorialAuthor
    >
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(articuloJsonLd(a))}</script>
      </Helmet>
      <Blocks blocks={a.blocks} />

      <h2 id="fragmentos">Lo que se dijo, tal cual</h2>
      <p>{ARTICULOS_TRANSCRIPT_NOTE}</p>
      <div data-testid="fragmentos">
        {a.fragments.map((f) => (
          <blockquote key={`${f.videoId}-${f.start}`}>
            <p>«{f.text}»</p>
            <footer>
              {f.kind === "episodio" ? <Link to={episodePath(f.videoId)}>{f.title}</Link> : <>{f.title} (Cuento)</>}
              {" · "}
              <a href={youtubeAt(f.videoId, f.start)} target="_blank" rel="noopener noreferrer">
                Oír en YouTube desde el minuto {minuteLabel(f.start)}
              </a>
            </footer>
          </blockquote>
        ))}
      </div>

      <h2 id="fuentes">Fuentes</h2>
      <ul>
        {a.sources.map((s) => (
          <li key={`${s.videoId}-${s.start}`}>
            <Link to={episodePath(s.videoId)}>{s.title}</Link>, publicado en {s.published}.{" "}
            <a href={youtubeAt(s.videoId, s.start)} target="_blank" rel="noopener noreferrer">Ver desde el minuto {minuteLabel(s.start)}</a>.
          </li>
        ))}
        {a.external.map((e) => (
          <li key={e.href}>
            <a href={e.href} target="_blank" rel="noopener noreferrer">{e.label}</a>. {e.note}
          </li>
        ))}
      </ul>
      {a.disclosure && <p data-testid="transparencia"><strong>Transparencia:</strong> {a.disclosure}</p>}

      <h2 id="sigue">Sigue por aquí</h2>
      <ul>
        {a.related.map((r) => <li key={r.href}><Link to={r.href}>{r.label}</Link></li>)}
      </ul>
    </BlogArticleLayout>
  );
};

export default ArticuloEditorial;
