import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const SECTIONS = [
  { href: "/prensa", title: "Sala de prensa", text: "Archivo de cobertura en medios, press kit y solicitudes." },
  { href: "/historia", title: "Historia", text: "Cronología documentada desde 2020, con sus fuentes." },
  { href: "/premios", title: "Premios y reconocimientos", text: "Premios, finalistas y fichas de festivales." },
  { href: "/hosts", title: "Conductores", text: "Juan Carlos Martínez (JuanSofa) y Jhon Da Silva (JhonSnacks)." },
];

/** Enlaces cruzados entre sala de prensa, historia y premios. */
const ArchiveLinks = ({ current }: { current: string }) => (
  <nav aria-labelledby="archivo-relacionado" className="py-14 sm:py-16 bg-muted/30 border-t-4 border-foreground">
    <div className="container mx-auto px-4 max-w-5xl">
      <h2 id="archivo-relacionado" className="font-display font-black text-2xl sm:text-3xl tracking-[-0.03em] mb-6">
        Sigue por el archivo
      </h2>
      <ul className="grid gap-4 sm:grid-cols-3">
        {SECTIONS.filter((s) => s.href !== current).map((s) => (
          <li key={s.href}>
            <Link
              to={s.href}
              className="group flex h-full flex-col bg-card border-2 border-foreground rounded-2xl p-5 hover:-translate-y-0.5 transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="font-display font-black text-lg leading-tight flex items-center justify-between gap-2">
                {s.title}
                <ArrowRight className="w-4 h-4 shrink-0 text-primary group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </span>
              <span className="font-body text-sm text-muted-foreground mt-2 leading-relaxed">{s.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </nav>
);

export default ArchiveLinks;
