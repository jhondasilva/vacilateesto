import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Users, BarChart3, Search, Sparkles } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HostsSection from "@/components/HostsSection";
import HostLinguisticInsights from "@/components/HostLinguisticInsights";
import LabHosts from "./LabHosts";
import { Link } from "react-router-dom";
import { hostsIdentitySchema } from "@/lib/hostIdentity";

type Section = "perfiles" | "insights" | "explorar";

const SECTIONS: { k: Section; label: string; icon: any; desc: string }[] = [
  { k: "perfiles", label: "Perfiles", icon: Users, desc: "Conoce a Jhon y Juan" },
  { k: "insights", label: "Insights", icon: BarChart3, desc: "Datos lingüísticos" },
  { k: "explorar", label: "Explorar contenido", icon: Search, desc: "Busca, compara y pregúntale a la IA" },
];

const Hosts = () => {
  const url = "https://www.vacilateesto.com/hosts";
  const [section, setSection] = useState<Section>("perfiles");

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Jhon Da Silva y Juan Carlos Martínez | Hosts de Vacílate Esto</title>
        <meta
          name="description"
          content="Biografías y webs de Jhon Da Silva (JhonSnacks) y Juan Carlos Martínez (JuanSofa), cofundadores y conductores de Vacílate Esto, creado en Caracas en 2020."
        />
        <link rel="canonical" href={url} />
        <meta property="og:title" content="Hosts de Vacílate Esto" />
        <meta property="og:description" content="Conoce a Jhon Da Silva (JhonSnacks) y Juan Carlos Martínez (JuanSofa), cofundadores y conductores de Vacílate Esto, y visita sus webs personales." />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify(hostsIdentitySchema)}</script>
      </Helmet>
      <Header />
      <main className="pt-24 pb-20">
        {/* Hero */}
        <section className="container mx-auto px-4 pt-8 pb-6 max-w-5xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-foreground text-background -rotate-1 border-2 border-foreground mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="font-display font-black text-[10px] uppercase tracking-widest">
              Los hosts · todo en un lugar
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-black tracking-tight leading-[0.95] mb-4">
            Hosts de <span className="text-gradient">Vacílate Esto</span>
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl">
            Conoce a <strong className="text-foreground">JhonSnacks</strong> y{" "}
            <strong className="text-foreground">JuanSofa</strong>, explora qué ha dicho cada uno en
            los episodios largos y shorts de YouTube, y pregúntale a la IA cualquier cosa sobre el
            contenido diarizado.
          </p>
          <p className="text-base text-muted-foreground max-w-2xl mt-4 leading-relaxed">
            Jhon Da Silva y Juan Carlos Martínez son los cofundadores y conductores de Vacílate Esto,
            que nació como podcast venezolano en Caracas en 2020, producido por{" "}
            <a href="https://elpatiocontent.com" className="underline underline-offset-4 hover:text-primary">El Patio Content Studio</a>.
            Hoy desarrolla una marca de entretenimiento y cultura hecha en Venezuela.
          </p>
          <p className="text-base text-muted-foreground max-w-2xl mt-4 leading-relaxed">
            Cada uno tiene su perfil con biografía, sitios personales y fuentes:{" "}
            <Link to="/hosts/jhon-da-silva" className="underline underline-offset-4 hover:text-primary">Jhon Da Silva (JhonSnacks)</Link> y{" "}
            <Link to="/hosts/juan-carlos-martinez" className="underline underline-offset-4 hover:text-primary">Juan Carlos Martínez (JuanSofa)</Link>.
          </p>
          <p className="text-base text-muted-foreground max-w-2xl mt-4 leading-relaxed">
            Lee <Link to="/blog/que-es-vacilate-esto-guia-canal-youtube" className="underline underline-offset-4 hover:text-primary">qué es Vacílate Esto y cómo explorar su canal de YouTube</Link>,
            conoce <Link to="/podcast-en-la-cumbre" className="underline underline-offset-4 hover:text-primary">Podcast en la Cumbre</Link> o mira{" "}
            <a href="https://www.youtube.com/watch?v=O1MNft72Ono" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-primary">Marketing Edition en YouTube<span className="sr-only"> (abre en otra pestaña)</span></a>.
          </p>
        </section>

        {/* Sticky section nav */}
        <div className="sticky top-20 z-30 bg-background/95 backdrop-blur-md border-y border-border">
          <div className="container mx-auto max-w-5xl px-4">
            <nav
              role="tablist"
              aria-label="Secciones de hosts"
              className="flex gap-1 sm:gap-2 overflow-x-auto py-3 scrollbar-none"
            >
              {SECTIONS.map(({ k, label, icon: Icon, desc }) => {
                const active = section === k;
                return (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSection(k)}
                    className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full border-2 transition-all whitespace-nowrap text-xs sm:text-sm font-semibold ${
                      active
                        ? "bg-foreground text-background border-foreground shadow-[3px_3px_0_hsl(var(--primary))]"
                        : "bg-background text-muted-foreground border-border hover:border-foreground/40 hover:text-foreground"
                    }`}
                    title={desc}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="mt-2">
          {section === "perfiles" && (
            <div className="pt-8">
              <HostsSection expanded />
            </div>
          )}

          {section === "insights" && <HostLinguisticInsights />}

          {section === "explorar" && (
            <section className="container mx-auto max-w-5xl px-4 py-10">
              <div className="mb-6">
                <h2 className="font-display font-black text-2xl md:text-4xl tracking-tight mb-2">
                  Explora el contenido de Jhon y Juan
                </h2>
                <p className="text-sm md:text-base text-muted-foreground">
                  Busca frases textuales por hablante, mira estadísticas por episodio o pregúntale
                  a la IA que conoce todo el contenido diarizado de episodios largos y shorts.
                </p>
              </div>
              <LabHosts embedded />
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Hosts;