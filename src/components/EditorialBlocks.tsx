import { Link } from "react-router-dom";
import type { Block, Inline } from "@/data/venezolanidad";

const InlinePart = ({ part, linkClass }: { part: Inline; linkClass?: string }) => {
  if (typeof part === "string") return <>{part}</>;
  if ("em" in part) return <em>{part.em}</em>;
  return part.href.startsWith("/")
    ? <Link to={part.href} className={linkClass}>{part.t}</Link>
    : <a href={part.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{part.t}</a>;
};

/** Párrafos y subtítulos de la guía de venezolanidad y de sus cuentos. */
const EditorialBlocks = ({ blocks, linkClass, pClass, h2Class, leadClass }: {
  blocks: Block[]; linkClass?: string; pClass?: string; h2Class?: string; leadClass?: string;
}) => (
  <>
    {blocks.map((block, i) => "h2" in block
      ? <h2 key={block.id} id={block.id} className={h2Class}>{block.h2}</h2>
      : (
        <p key={i} className={i === 0 && leadClass ? leadClass : pClass}>
          {block.p.map((part, j) => <InlinePart key={j} part={part} linkClass={linkClass} />)}
        </p>
      ))}
  </>
);

export default EditorialBlocks;
