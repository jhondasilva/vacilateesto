// Un solo comando para poner al día el archivo público cuando hay videos o subtítulos nuevos:
//   1. transcripciones estáticas de episodios largos (lee la base, solo texto y tiempos)
//   2. índice mínimo de Shorts con texto (lee la base, solo extractos breves)
//   3. índice temático, pasajes, preguntas, relaciones y bloque de temas del sitemap (sin base)
//   node scripts/seo/regenerate-archive.mjs
// No escribe en la base ni llama a servicios externos. Los cambios se ven en el sitio al publicar.
import { execFileSync } from "node:child_process";

for (const script of ["scripts/transcripts/build-transcripts.mjs", "scripts/seo/build-shorts-index.mjs", "scripts/seo/build-archive.mjs"]) {
  console.log(`\n> ${script}`);
  execFileSync("node", [script], { stdio: "inherit" });
}
