import { Link } from "react-router-dom";
import { YOUTUBE_FORMATS, YOUTUBE_SUPPORT_LISTS } from "@/data/bibliotecaExtras";

const link = "underline decoration-primary decoration-2 underline-offset-4 hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm";

export default function ChannelFormats({ id = "explorar-formatos" }: { id?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24" data-testid="formatos-canal">
      <h2 id={`${id}-title`} className="font-display font-black text-2xl sm:text-3xl tracking-[-0.03em]">Explorar por formato</h2>
      <p className="font-body text-base text-foreground/80 leading-relaxed mt-2 max-w-3xl">
        ¿Quieres una conversación con invitados, un Cuento corto o una ruta para comer? Estas son las listas del canal. Cada formato puede recorrer distintos temas y lugares.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-5" aria-label="Formatos del canal">
        {YOUTUBE_FORMATS.map((f) => (
          <li key={f.slug} className="rounded-2xl border-2 border-foreground bg-card p-5">
            <h3 className="font-display font-black text-xl tracking-[-0.02em]">{f.name}</h3>
            <p className="font-body text-base text-foreground/80 leading-relaxed mt-2">{f.text}</p>
            <p className="font-body text-sm font-semibold mt-3"><a href={f.href} target="_blank" rel="noopener noreferrer" className={link}>{f.cta}</a></p>
            {f.siteLink && <p className="font-body text-sm mt-3"><Link to={f.siteLink.href} className={link}>{f.siteLink.label}</Link></p>}
          </li>
        ))}
      </ul>
      <p className="font-body text-base mt-5">
        Además de los formatos en video, reunimos nuestros trabajos con datos y método en <Link to="/investigaciones" className={link}>Investigaciones</Link>,
        y cada conductor tiene su perfil: <Link to="/hosts/juan-carlos-martinez" className={link}>Juan Carlos Martínez</Link> y <Link to="/hosts/jhon-da-silva" className={link}>Jhon Da Silva</Link>.
      </p>
      <div className="mt-6 rounded-2xl border-2 border-foreground p-5" data-testid="listas-apoyo">
        <h3 className="font-display font-black text-xl">Listas de apoyo</h3>
        <p className="font-body text-sm text-muted-foreground mt-2">Streaming reúne transmisiones y Promos reúne piezas promocionales. Se consultan aparte de los temas y formatos editoriales.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-3 mt-3 font-body text-sm font-semibold">
          {YOUTUBE_SUPPORT_LISTS.map((f) => <li key={f.slug}><a href={f.href} target="_blank" rel="noopener noreferrer" className={link}>{f.cta}</a></li>)}
        </ul>
      </div>
    </section>
  );
}