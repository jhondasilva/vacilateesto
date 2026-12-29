import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { trackShare } from "@/lib/analytics";
import { SHARE_LABEL, shareHref, sharedArticleUrl } from "@/lib/utm";

const NETWORKS = ["whatsapp", "x", "facebook", "linkedin", "telegram"] as const;
const pill = "inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-semibold border border-border rounded-full text-foreground hover:bg-muted transition-colors";

/** Botones de compartir del blog. Cada clic se mide una vez, por red, sin datos personales. */
const ShareButtons = ({ canonicalPath, title }: { canonicalPath: string; title: string }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sharedArticleUrl(canonicalPath, "enlace"));
      setCopied(true);
      trackShare("enlace");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <section aria-labelledby="compartir-articulo" className="mt-8" data-testid="compartir-articulo">
      <h2 id="compartir-articulo" className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
        <Share2 className="w-4 h-4" aria-hidden="true" /> Compartir este artículo
      </h2>
      <ul className="flex flex-wrap gap-2">
        {NETWORKS.map((n) => (
          <li key={n}>
            <a
              href={shareHref(n, canonicalPath, title)}
              target="_blank"
              rel="noopener noreferrer"
              data-share={n}
              aria-label={`Compartir en ${SHARE_LABEL[n]}`}
              onClick={() => trackShare(n)}
              className={pill}
            >
              {SHARE_LABEL[n]}
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={copy} className={pill} aria-live="polite">
            {copied ? <Check className="w-4 h-4" aria-hidden="true" /> : <Link2 className="w-4 h-4" aria-hidden="true" />}
            {copied ? "Enlace copiado" : SHARE_LABEL.enlace}
          </button>
        </li>
      </ul>
    </section>
  );
};

export default ShareButtons;
