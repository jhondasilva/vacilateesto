import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Globe, Instagram } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFound from "./NotFound";
import jhonDaSilva from "@/assets/jhon-da-silva.jpg";
import juanCarlosMartinez from "@/assets/juan-carlos-martinez.jpg";
import { SITE } from "@/lib/seo";
import { HOST_PROFILES, HOST_SITE_SOURCES, hostBySlug, hostJsonLd, hostPath, hostPress, hostTitle } from "@/data/hosts";

const PHOTOS: Record<string, string> = { "jhon-da-silva": jhonDaSilva, "juan-carlos-martinez": juanCarlosMartinez };
const link = "underline decoration-primary decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";
const h2 = "font-display font-black text-2xl sm:text-3xl tracking-[-0.03em] leading-tight";

const HostProfilePage = ({ slug }: { slug: string }) => {
  const host = hostBySlug(slug);
  if (!host) return <NotFound />;
  const url = `${SITE}${hostPath(host.slug)}`;
  const title = hostTitle(host);
  const press = hostPress(host);
  const other = HOST_PROFILES.find((h) => h.slug !== host.slug)!;
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={host.description} />
        <link rel="canonical" href={url} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="profile" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={host.description} />
        <script type="application/ld+json">{JSON.stringify(hostJsonLd(host))}</script>
      </Helmet>
      <Header />
      <main>
        <article>
          <header className="bg-foreground text-background border-b-4 border-foreground pt-28 pb-12 sm:pt-32 sm:pb-14">
            <div className="container mx-auto px-4 max-w-4xl grid gap-8 sm:grid-cols-[1fr_220px] items-end">
              <div>
                <nav aria-label="Ruta de navegación" className="mb-6 font-body text-sm text-background/70">
                  <Link to="/" className="hover:text-primary">Inicio</Link> · <Link to="/hosts" className="hover:text-primary">Hosts</Link>
                </nav>
                <p className="inline-flex px-3 py-1.5 mb-5 bg-primary text-primary-foreground border-2 border-background rounded-full font-display font-black text-[10px] uppercase tracking-widest">{host.jobTitle}</p>
                <h1 className="font-display font-black text-3xl sm:text-5xl tracking-[-0.04em] leading-[1.02]">{host.name}</h1>
                <p className="font-display font-black text-lg uppercase tracking-widest text-primary mt-2">{host.alias}</p>
              </div>
              <img src={PHOTOS[host.slug]} alt={`Retrato de ${host.name}`} width={220} height={220} decoding="async"
                className="w-40 h-40 sm:w-[220px] sm:h-[220px] object-cover object-top rounded-2xl border-2 border-background" />
            </div>
          </header>

          <div className="container mx-auto px-4 max-w-4xl py-10 sm:py-12 space-y-12 font-body text-base sm:text-lg leading-relaxed">
            <section aria-labelledby="bio" className="max-w-3xl">
              <h2 id="bio" className={h2}>Quién es</h2>
              {host.biography.map((p) => <p key={p} className="mt-4" data-testid="host-bio">{p}</p>)}
              <ul className="flex flex-wrap gap-x-6 gap-y-3 mt-6 text-base font-semibold" aria-label={`Sitios personales de ${host.name}`}>
                <li><a href={host.website} target="_blank" rel="noopener noreferrer me" className={`inline-flex items-center gap-2 ${link}`}>
                  <Globe className="w-4 h-4" aria-hidden="true" />{host.website.replace("https://", "").replace(/\/$/, "")}<span className="sr-only"> (web personal, abre en otra pestaña)</span></a></li>
                <li><a href={host.instagram} target="_blank" rel="noopener noreferrer me" className={`inline-flex items-center gap-2 ${link}`}>
                  <Instagram className="w-4 h-4" aria-hidden="true" />Instagram personal<span className="sr-only"> (abre en otra pestaña)</span></a></li>
              </ul>
            </section>

            <section aria-labelledby="formatos">
              <h2 id="formatos" className={h2}>Dónde ver a {host.firstName}</h2>
              <p className="mt-3 max-w-3xl">Juan y Jhon conducen juntos los formatos de Vacílate Esto. Cada página reúne los videos de su lista oficial.</p>
              <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2 mt-4 text-base">
                {host.formats.map((f) => <li key={f.href}><Link to={f.href} className={link}>{f.label}</Link></li>)}
              </ul>
            </section>

            <section aria-labelledby="fuentes">
              <h2 id="fuentes" className={h2}>Fuentes</h2>
              <p className="mt-3 max-w-3xl">Esta página se apoya en la web personal de {host.firstName}, en lo publicado en este sitio y en el archivo de prensa.</p>
              {press.length > 0 && (
                <>
                  <h3 className="font-display font-black text-xl tracking-[-0.02em] mt-6">En medios</h3>
                  <ul className="mt-3 space-y-3 text-base" data-testid="host-prensa">
                    {press.map((l) => (
                      <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer" className={link}>{l.title}</a>
                        <span className="block text-sm text-muted-foreground">{l.outlet}{l.context ? ` · ${l.context}` : ""}</span></li>
                    ))}
                  </ul>
                </>
              )}
              <h3 className="font-display font-black text-xl tracking-[-0.02em] mt-6">En este sitio</h3>
              <ul className="mt-3 space-y-2 text-base">
                {HOST_SITE_SOURCES.map((s) => <li key={s.href}><Link to={s.href} className={link}>{s.label}</Link></li>)}
              </ul>
            </section>

            <p className="text-base">
              También puedes leer el perfil de <Link to={hostPath(other.slug)} className={link}>{other.name} ({other.alias})</Link> o volver a <Link to="/hosts" className={link}>la página de los hosts</Link>.
            </p>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default HostProfilePage;
