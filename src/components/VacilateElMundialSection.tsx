import { Link } from "react-router-dom";
import { ArrowUpRight, Archive } from "lucide-react";
import logoVacilateElMundial from "@/assets/logo-vacilate-futbol.png";

const FORMATS = [
  { title: "El Gol y el Taco", text: "La comida de las sedes, plato por plato." },
  { title: "Vacílalo News", text: "Las noticias del torneo con ironía y datos curiosos." },
  { title: "Desde el Estadio", text: "La ruta, las zonas de hinchas y los cánticos." },
];

/** Archivo de la cobertura del Mundial 2026 (terminó en julio de 2026). */
const VacilateElMundialSection = () => (
  <section
    id="vacilate-el-futbol"
    aria-labelledby="vem-title"
    itemScope
    itemType="https://schema.org/WebPageElement"
    className="relative overflow-hidden bg-background pb-16 md:pb-20"
  >
    <meta itemProp="name" content="Archivo: Vacílate El Fútbol, la cobertura del Mundial 2026" />
    <meta itemProp="description" content="Archivo de Vacílate El Fútbol: la cobertura que Vacílate Esto hizo del Mundial 2026 en México, Estados Unidos y Canadá, con fútbol, comida e historias de la ruta." />
    <meta itemProp="url" content="https://www.vacilateesto.com/vacilate-el-futbol" />
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto rounded-3xl border-2 border-foreground bg-background p-6 sm:p-8 md:p-10 sticker-shadow-lg-foreground grid md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-4">
          <img src={logoVacilateElMundial} alt="Vacílate El Fútbol 2026" loading="lazy" decoding="async" className="w-full max-w-[220px] mx-auto h-auto" />
        </div>
        <div className="md:col-span-8">
          <p className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-foreground text-background border-2 border-foreground font-display font-black text-[10px] uppercase tracking-widest">
            <Archive className="w-3.5 h-3.5" aria-hidden="true" /> Archivo · Mundial 2026
          </p>
          <h2 id="vem-title" className="font-display font-black tracking-[-0.03em] leading-[0.95] text-3xl sm:text-4xl md:text-5xl mt-4">
            vacílate <span className="text-gradient italic inline-block pr-[0.12em]">el fútbol</span>
          </h2>
          <p className="font-body text-sm sm:text-base text-muted-foreground leading-relaxed mt-4">
            Así cubrimos el Mundial 2026 en México, Estados Unidos y Canadá: el fútbol visto desde la comida, la calle y los cuentos de la ruta. El torneo terminó en julio de 2026 y la cobertura queda aquí como archivo.
          </p>
          <ul className="grid sm:grid-cols-3 gap-3 mt-5">
            {FORMATS.map((f) => (
              <li key={f.title} className="rounded-2xl border-2 border-foreground p-3">
                <h3 className="font-display font-black text-sm uppercase tracking-tight">{f.title}</h3>
                <p className="font-body text-xs text-muted-foreground leading-relaxed mt-1">{f.text}</p>
              </li>
            ))}
          </ul>
          <Link
            to="/vacilate-el-futbol"
            className="group inline-flex items-center gap-1.5 mt-6 font-body font-bold text-sm sm:text-base underline decoration-primary decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
          >
            Ver el archivo de la cobertura
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default VacilateElMundialSection;
