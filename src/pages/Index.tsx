import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import HeroBanner from "@/components/HeroBanner";
import HeroSection from "@/components/HeroSection";
import EpisodesSection from "@/components/EpisodesSection";
import ShortsSection from "@/components/ShortsSection";
import HomeSearchSection from "@/components/HomeSearchSection";
import HostsSection from "@/components/HostsSection";
import PeloticaSection from "@/components/PeloticaSection";
import GuerraComercialesSection from "@/components/GuerraComercialesSection";
import VacilateElMundialSection from "@/components/VacilateElMundialSection";
import RutasSection from "@/components/RutasSection";
import NewsletterSection from "@/components/NewsletterSection";
import BlogSection from "@/components/BlogSection";
import FaliHomeSection from "@/components/FaliHomeSection";
import BibliotecaHomeSection from "@/components/BibliotecaHomeSection";
import CumbreHomeSection from "@/components/CumbreHomeSection";
import ProjectsIntroSection from "@/components/ProjectsIntroSection";
import BrandsContactSection from "@/components/BrandsContactSection";
import Footer from "@/components/Footer";
import { HOST_PEOPLE, HOST_REFERENCES } from "@/lib/hostIdentity";
import { TARGET_MIN_AGE } from "@/data/venezolanidad";
import { BRAND_KEYWORDS } from "@/data/brand";

const Index = () => {
  return (
    <>
      <Helmet>
        <title>Vacílate Esto | Entretenimiento y cultura desde Venezuela</title>
        <meta name="description" content="Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela desde 2020. Juan y Jhon cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías." />
        <meta name="keywords" content={BRAND_KEYWORDS} />
        <link rel="canonical" href="https://www.vacilateesto.com/" />
        
        {/* Robots */}
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        
        {/* Geo tags */}
        <meta name="geo.region" content="VE" />
        <meta name="geo.placename" content="Venezuela" />
        <meta name="content-language" content="es-VE" />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Vacílate Esto" />
        <meta property="og:title" content="Vacílate Esto | Entretenimiento y cultura desde Venezuela" />
        <meta property="og:description" content="Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela desde 2020. Juan y Jhon cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías." />
        <meta property="og:url" content="https://www.vacilateesto.com/" />
        <meta property="og:locale" content="es_VE" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@vacilateesto" />
        <meta name="twitter:title" content="Vacílate Esto | Entretenimiento y cultura desde Venezuela" />
        <meta name="twitter:description" content="Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela desde 2020. Juan y Jhon cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías." />

        {/* JSON-LD Structured Data - Organization */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "@id": "https://www.vacilateesto.com/#organization",
            "name": "Vacílate Esto",
            "alternateName": ["Vacilate Esto", "VE"],
            "description": "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela, creada en Caracas en 2020 por Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks) y producida por El Patio Content Studio. Dos adultos curiosos que cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías. El podcast es uno de sus formatos, junto a cuentos, documentales, deportes y experiencias como Podcast en la Cumbre, la Ruta del Ramen y Pelotica de Goma.",
            "url": "https://www.vacilateesto.com",
            "logo": "https://www.vacilateesto.com/favicon.png",
            "image": "https://www.vacilateesto.com/favicon.png",
            "foundingDate": "2020",
            "foundingLocation": {
              "@type": "Place",
              "name": "Caracas, Venezuela"
            },
            "areaServed": {
              "@type": "Country",
              "name": "Venezuela"
            },
            "inLanguage": "es-VE",
            "founder": HOST_PEOPLE,
            "sameAs": [
              "https://www.youtube.com/@Vacilateestopodcast",
              "https://www.instagram.com/vacilateestopodcast",
              "https://www.tiktok.com/@vacilateesto",
              "https://open.spotify.com/show/2b2AeZVRxEFkNy1KKYkQG1",
              "https://www.twitch.tv/vacilateesto"
            ],
            "parentOrganization": {
              "@type": "Organization",
              "name": "El Patio Content Studio"
            },
            "slogan": "Entretenimiento y cultura desde Venezuela",
            "knowsAbout": ["Entertainment", "Marketing", "Advertising", "Pop Culture", "History", "Venezuela", "Gastronomy", "Travel", "Sports"]
          })}
        </script>

        {/* JSON-LD Structured Data - PodcastSeries */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "PodcastSeries",
            "@id": "https://www.vacilateesto.com/#podcast",
            "name": "Vacílate Esto",
            "creator": HOST_REFERENCES,
            "description": "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela, creada en Caracas en 2020 por Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks) y producida por El Patio Content Studio. Dos adultos curiosos que cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías. El podcast es uno de sus formatos, junto a cuentos, documentales, deportes y experiencias como Podcast en la Cumbre, la Ruta del Ramen y Pelotica de Goma.",
            "url": "https://www.vacilateesto.com",
            "webFeed": "https://open.spotify.com/show/2b2AeZVRxEFkNy1KKYkQG1",
            "inLanguage": "es-VE",
            "author": {
              "@id": "https://www.vacilateesto.com/#organization"
            },
            "genre": ["Entertainment", "Sports", "Food", "History", "Culture"],
            "audience": { "@type": "PeopleAudience", "suggestedMinAge": TARGET_MIN_AGE },
            "keywords": "entretenimiento, cultura, historias de Venezuela y del mundo, marketing, cultura pop, podcast, cuentos, documentales",
            "countryOfOrigin": {
              "@type": "Country",
              "name": "Venezuela"
            },
            "potentialAction": {
              "@type": "ListenAction",
              "target": [
                {
                  "@type": "EntryPoint",
                  "urlTemplate": "https://open.spotify.com/show/2b2AeZVRxEFkNy1KKYkQG1",
                  "actionPlatform": "https://schema.org/DesktopWebPlatform"
                },
                {
                  "@type": "EntryPoint",
                  "urlTemplate": "https://www.youtube.com/@Vacilateestopodcast",
                  "actionPlatform": "https://schema.org/DesktopWebPlatform"
                }
              ]
            }
          })}
        </script>
        
        {/* JSON-LD Structured Data - WebSite with SearchAction */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "Vacílate Esto",
            "alternateName": "Vacilate Esto",
            "url": "https://www.vacilateesto.com",
            "description": "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela, creada en Caracas en 2020 por Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks) y producida por El Patio Content Studio. Dos adultos curiosos que cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías. El podcast es uno de sus formatos, junto a cuentos, documentales, deportes y experiencias como Podcast en la Cumbre, la Ruta del Ramen y Pelotica de Goma.",
            "inLanguage": "es-VE",
            "publisher": {
              "@id": "https://www.vacilateesto.com/#organization"
            }
          })}
        </script>
        
        {/* JSON-LD Structured Data - FAQPage */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "¿Qué es Vacílate Esto?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela, creada en Caracas en 2020 por Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks) y producida por El Patio Content Studio. Dos adultos curiosos que cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías. El podcast es uno de sus formatos, junto a cuentos, documentales, deportes y experiencias como Podcast en la Cumbre, la Ruta del Ramen y Pelotica de Goma."
                }
              },
              {
                "@type": "Question",
                "name": "¿Qué contenidos hace Vacílate Esto?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "El podcast de episodios largos es uno de sus formatos, junto a cuentos en video corto, documentales, deportes como Pelotica de Goma y experiencias como Podcast en la Cumbre y la Ruta del Ramen. La Biblioteca digital de la venezolanidad reúne fragmentos de las conversaciones por tema."
                }
              },
              {
                "@type": "Question",
                "name": "¿Dónde puedo escuchar Vacílate Esto?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Vacílate Esto está disponible gratis en Spotify, YouTube, Apple Podcasts, TikTok, Twitch y todas las plataformas principales de contenido."
                }
              },
              {
                "@type": "Question",
                "name": "¿Quiénes son los hosts de Vacílate Esto?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Los hosts son Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks), dos venezolanos curiosos que fundaron Vacílate Esto en Caracas en 2020 para contar historias de Venezuela y el mundo."
                }
              }
            ]
          })}
        </script>

        {/* JSON-LD Structured Data - ItemList of Home sections (sitelinks + AI navigation) */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            "name": "Secciones de Vacílate Esto",
            "description": "Mapa de las secciones, proyectos y plataformas de Vacílate Esto.",
            "itemListOrder": "https://schema.org/ItemListOrderAscending",
            "numberOfItems": 15,
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Inicio", "url": "https://www.vacilateesto.com/#hero" },
              { "@type": "ListItem", "position": 2, "name": "Buscador", "url": "https://www.vacilateesto.com/#search" },
              { "@type": "ListItem", "position": 3, "name": "Biblioteca de Vacílate Esto", "url": "https://www.vacilateesto.com/#biblioteca" },
              { "@type": "ListItem", "position": 4, "name": "Episodios recientes", "url": "https://www.vacilateesto.com/#episodes" },
              { "@type": "ListItem", "position": 5, "name": "Shorts y cuentos", "url": "https://www.vacilateesto.com/#shorts" },
              { "@type": "ListItem", "position": 6, "name": "Podcast en la Cumbre: Pico Bolívar", "url": "https://www.vacilateesto.com/#cumbre" },
              { "@type": "ListItem", "position": 7, "name": "Blog", "url": "https://www.vacilateesto.com/#blog" },
              { "@type": "ListItem", "position": 8, "name": "Hosts: Juan y Jhon", "url": "https://www.vacilateesto.com/#hosts" },
              { "@type": "ListItem", "position": 9, "name": "Proyectos", "url": "https://www.vacilateesto.com/#proyectos" },
              { "@type": "ListItem", "position": 10, "name": "FALI", "url": "https://www.vacilateesto.com/#fali" },
              { "@type": "ListItem", "position": 11, "name": "Pelotica de Goma", "url": "https://www.vacilateesto.com/#pelotica-de-goma" },
              { "@type": "ListItem", "position": 12, "name": "Guerra de Comerciales", "url": "https://www.vacilateesto.com/#guerra-comerciales" },
              { "@type": "ListItem", "position": 13, "name": "Rutas del Ramen y del BBQ", "url": "https://www.vacilateesto.com/#rutas" },
              { "@type": "ListItem", "position": 14, "name": "Newsletter", "url": "https://www.vacilateesto.com/#newsletter" },
              { "@type": "ListItem", "position": 15, "name": "Marcas y contacto", "url": "https://www.vacilateesto.com/#marcas" }
            ]
          })}
        </script>

        {/* JSON-LD - SiteNavigationElement (sub-pages and projects for Google + AI crawlers) */}
        <script type="application/ld+json">
          {JSON.stringify([
            { "@context": "https://schema.org", "@type": "SiteNavigationElement", "position": 1, "name": "Inicio", "url": "https://www.vacilateesto.com/" },
            { "@context": "https://schema.org", "@type": "SiteNavigationElement", "position": 2, "name": "Biblioteca digital de la venezolanidad", "url": "https://www.vacilateesto.com/biblioteca" },
            { "@context": "https://schema.org", "@type": "SiteNavigationElement", "position": 3, "name": "Buscador", "url": "https://www.vacilateesto.com/buscador" },
            { "@context": "https://schema.org", "@type": "SiteNavigationElement", "position": 4, "name": "Episodios", "url": "https://www.vacilateesto.com/episodios" },
            { "@context": "https://schema.org", "@type": "SiteNavigationElement", "position": 5, "name": "Temas", "url": "https://www.vacilateesto.com/temas" },
            { "@context": "https://schema.org", "@type": "SiteNavigationElement", "position": 6, "name": "Blog", "url": "https://www.vacilateesto.com/blog" },
            { "@context": "https://schema.org", "@type": "SiteNavigationElement", "position": 7, "name": "Podcast en la Cumbre", "url": "https://www.vacilateesto.com/podcast-en-la-cumbre" },
            { "@context": "https://schema.org", "@type": "SiteNavigationElement", "position": 8, "name": "Hosts", "url": "https://www.vacilateesto.com/hosts" },
            { "@context": "https://schema.org", "@type": "SiteNavigationElement", "position": 9, "name": "Media Kit", "url": "https://www.vacilateesto.com/media-kit" }
          ])}
        </script>
      </Helmet>
      <div className="min-h-screen bg-background">
        <Header />
        <main role="main" aria-label="Contenido principal de Vacílate Esto">
          <article itemScope itemType="https://schema.org/Organization">
            <meta itemProp="name" content="Vacílate Esto" />
            <meta itemProp="description" content="Vacílate Esto es una marca de entretenimiento y cultura hecha en Venezuela desde 2020. Juan y Jhon cuentan historias de Venezuela y del mundo sobre marketing, cultura pop, historia, gastronomía, viajes y deportes, con humor, anécdotas y teorías." />
            <meta itemProp="inLanguage" content="es-VE" />
            <HeroBanner />
            <HeroSection />
            <HomeSearchSection />
            <BibliotecaHomeSection />
            <EpisodesSection />
            <ShortsSection />
            <CumbreHomeSection />
            <BlogSection />
            <HostsSection />
            <ProjectsIntroSection />
            <FaliHomeSection />
            <VacilateElMundialSection />
            <PeloticaSection />
            <GuerraComercialesSection />
            <RutasSection />
            <NewsletterSection />
            <BrandsContactSection />
          </article>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Index;
