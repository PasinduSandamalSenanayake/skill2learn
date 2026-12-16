import { encode, fonts } from '@/lib/cv/fonts';
import { PAGE } from '@/lib/cv/layout';

function Text({ item }) {
  const font = fonts[item.font];
  // Hold each line to its PDF width even where Arial or Times is missing.
  const fit = encode(item.text) ? { textLength: item.w, lengthAdjust: 'spacingAndGlyphs' } : {};
  const text = (
    <text
      x={item.x} y={item.y} fill={item.color}
      fontFamily={font.family} fontSize={item.size} fontWeight={font.weight} fontStyle={font.style}
      letterSpacing={item.track || undefined} {...fit}
    >
      {item.text}
    </text>
  );
  return item.link ? <a href={item.link} target="_blank" rel="noopener noreferrer">{text}</a> : text;
}

/** One A4 page of the CV, drawn from the result of layoutCv(). */
export default function Sheet({ items, number, total }) {
  return (
    <svg className="sheet" viewBox={`0 0 ${PAGE.w} ${PAGE.h}`} role="group" aria-label={`Page ${number} of ${total}`}>
      {items.map((item, i) => {
        if (item.t === 'text') return <Text key={i} item={item} />;
        if (item.t === 'line') return <line key={i} x1={item.x1} y1={item.y1} x2={item.x2} y2={item.y2} stroke={item.color} strokeWidth={item.w} />;
        return <image key={i} x={item.x} y={item.y} width={item.w} height={item.h} href={item.src} />;
      })}
    </svg>
  );
}
