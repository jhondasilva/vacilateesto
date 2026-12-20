import { useParams } from "react-router-dom";
import { fichaBySlug } from "@/data/fichas";
import BibliotecaFicha from "./BibliotecaFicha";
import BibliotecaTema from "./BibliotecaTema";

/** /biblioteca/:slug sirve una ficha individual o un tema de la colección; los slugs no se repiten. */
const BibliotecaEntry = () => {
  const { slug = "" } = useParams();
  const ficha = fichaBySlug(slug);
  return ficha ? <BibliotecaFicha key={ficha.slug} ficha={ficha} /> : <BibliotecaTema key={slug} />;
};

export default BibliotecaEntry;
