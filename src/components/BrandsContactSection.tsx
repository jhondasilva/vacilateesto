import { Link } from "react-router-dom";
import { ArrowUpRight, Handshake } from "lucide-react";
import StickerMarquee from "@/components/StickerMarquee";
import StickerHeader from "@/components/StickerHeader";

const TICKER = ["MARCAS", "★", "MEDIA KIT", "✦", "CONTACTO", "★", "HECHO EN CARACAS", "✦"];
const LINKS = [
  { label: "Media Kit", text: "Formatos, audiencia con fecha y fuente, y cómo trabajar con nosotros.", href: "/media-kit" },
  { label: "Premios", text: "Reconocimientos y finalistas, cada uno con su resultado.", href: "/premios" },
  { label: "Sala de prensa", text: "Cobertura en medios y material para periodistas.", href: "/prensa" },
];

const BrandsContactSection = () => (
  <section id="marcas" className="relative overflow-hidden bg-background pt-0 pb-20 md:pb-28" aria-labelledby="marcas-title" itemScope itemType="https://schema.org/WebPageElement">
    <meta itemProp="name" content="Marcas y contacto" />
    <meta itemProp="description" content="Para marcas y medios: el Media Kit de Vacílate Esto reúne formatos, audiencia con fecha y fuente y el contacto comercial." />
    <meta itemProp="url" content="https://www.vacilateesto.com/#marcas" />

    <StickerMarquee items={TICKER} variant="primary" className="mb-16 md:mb-20" reverse />

    <div className="container mx-auto px-4">
      <StickerHeader
        titleId="marcas-title"
        badge="Para marcas"
        badgeIcon={Handshake}
        title="hablemos de"
        highlight="tu marca"
        description="Si tu marca quiere contar algo en Venezuela, el Media Kit tiene los formatos, los números con su fecha y su fuente, y el contacto."
      />
      <ul className="grid gap-4 sm:gap-5 sm:grid-cols-3 max-w-5xl mx-auto">
        {LINKS.map((l, i) => (
          <li key={l.href}>
            <Link
              to={l.href}
              className={`group flex h-full flex-col rounded-3xl border-2 border-foreground bg-background p-5 sm:p-6 hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sticker-shadow-${i % 2 === 0 ? "primary" : "accent"}`}
            >
              <span className="font-display font-black text-xl tracking-tight group-hover:text-primary transition-colors">{l.label}</span>
              <span className="font-body text-sm text-muted-foreground leading-relaxed mt-2 flex-1">{l.text}</span>
              <ArrowUpRight className="w-4 h-4 mt-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-center font-body text-sm text-muted-foreground mt-8">
        Redes y enlaces de contacto, al final de esta página.
      </p>
    </div>
  </section>
);

export default BrandsContactSection;
