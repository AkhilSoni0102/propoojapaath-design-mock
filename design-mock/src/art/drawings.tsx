// The pictures. Two-tone filled drawings in the mock's gold and maroon on a soft-gold circle
// (decisions 24 Nov 2026, "Picture style"). Every drawing sits in a 96 x 96 box, kept inside a
// radius of about 36 so it reads at 40px. Fills and strokes only through the art-* classes in
// art.css (which read the --art-* tokens), so the cream and the maroon theme both work.
// No deity faces: each puja is drawn through its ritual object or well-known symbol.
import type { ReactNode } from "react";
import "./art.css";
import type {
  PujaArtProps, StageArtProps, HintArtProps, DocArtProps, PayArtProps, CategoryArtProps,
  TimeArtProps, MarkArtProps, FigureArtProps,
} from "./index";

function Frame({ size = 96, label, className = "", children }: { size?: number; label?: string; className?: string; children: ReactNode }) {
  return (
    <svg className={`art ${className}`} width={size} height={size} viewBox="0 0 96 96" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false">
      <circle className="art-bg" cx="48" cy="48" r="48" />
      {children}
    </svg>
  );
}

// ---------------------------------------------------------------- shared parts

/** Scales a drawing about the centre so its ink stays inside the safe area of the circle. */
const Fit = ({ k, children }: { k: number; children: ReactNode }) => (
  <g transform={`translate(48 48) scale(${k}) translate(-48 -48)`}>{children}</g>
);

/** A flame standing on (x, y), 30 units tall at s = 1. */
const Flame = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="art-g" d="M0 0C-7.5 0-11-5-11-10.5C-11-18.5-3.5-21.5 0-31C3.5-21.5 11-18.5 11-10.5C11-5 7.5 0 0 0Z" />
    <path className="art-gl" d="M0-2.5C-3.6-2.5-5.4-5-5.4-8C-5.4-12.5-1.8-14.5 0-19.5C1.8-14.5 5.4-12.5 5.4-8C5.4-5 3.6-2.5 0-2.5Z" />
  </g>
);

/** A clay diya with its flame, centred on x with its rim at y. */
const Diya = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="art-m" d="M-15 0H15C14 8 8 12.5 0 12.5C-8 12.5-14 8-15 0Z" />
    <path className="art-m" d="M11 0L20-4.5L15.5 3Z" />
    <rect className="art-g" x="-15" y="-2" width="30" height="4" rx="2" />
    <Flame x={0} y={-2.5} s={0.62} />
  </g>
);

/** A modak (sweet dumpling): base centred on x at y. */
const Modak = ({ x, y, s = 1, tone = "art-m" }: { x: number; y: number; s?: number; tone?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className={tone} d="M-12 0C-15.5-5-12.5-11-6.5-15C-3.5-17-1.2-20 0-25.5C1.2-20 3.5-17 6.5-15C12.5-11 15.5-5 12 0Z" />
    <path className={tone === "art-m" ? "art-sgl" : "art-sm"} strokeWidth="2" d="M0-2V-19M-6.5-2C-7.5-7-5.5-11-2.5-15M6.5-2C7.5-7 5.5-11 2.5-15" />
  </g>
);

/** The kalash with coconut and five mango leaves (Satyanarayan, and the fallback picture). */
const Kalash = () => (
  <>
    <path className="art-g" d="M48 37C40 31 29 30 19 35C29 41 40 41 48 37Z" />
    <path className="art-g" d="M48 37C56 31 67 30 77 35C67 41 56 41 48 37Z" />
    <path className="art-g" d="M48 36C43 27 35 21 25 19C28 29 37 35 48 36Z" />
    <path className="art-g" d="M48 36C53 27 61 21 71 19C68 29 59 35 48 36Z" />
    <ellipse className="art-m" cx="48" cy="25" rx="9.5" ry="11.5" />
    <path className="art-m" d="M44 16L48 8L52 16Z" />
    <rect className="art-gl" x="46.5" y="21" width="3" height="9" rx="1.5" />
    <rect className="art-g" x="35" y="34.5" width="26" height="5.5" rx="2.75" />
    <path className="art-m" d="M40 40H56L58.5 45.5H37.5Z" />
    <path className="art-m" d="M48 44C60 44 68 51 68 61C68 71 59 79 48 79C37 79 28 71 28 61C28 51 36 44 48 44Z" />
    <rect className="art-g" x="28.6" y="57" width="38.8" height="6" rx="1" />
    <circle className="art-c" cx="38" cy="60" r="1.6" /><circle className="art-c" cx="48" cy="60" r="1.6" /><circle className="art-c" cx="58" cy="60" r="1.6" />
  </>
);

/** Stepped square havan kund with three flames. */
const HavanKund = () => (
  <>
    <Flame x={36} y={57} s={0.68} />
    <Flame x={60} y={57} s={0.68} />
    <Flame x={48} y={57} s={1.08} />
    <rect className="art-m" x="20" y="56" width="56" height="7" rx="2" />
    <rect className="art-g" x="25" y="63" width="46" height="6.5" />
    <rect className="art-m" x="30" y="69.5" width="36" height="7" rx="2" />
  </>
);

/** Lotus of five petals with its base at (48, y). */
const Lotus = ({ y = 62, tones = ["art-g", "art-m", "art-g"] }: { y?: number; tones?: string[] }) => (
  <g transform={`translate(0 ${y - 62})`}>
    <path className={tones[0]} d="M48 62C36 64 24 60 17 51C30 48 40 53 48 62Z" />
    <path className={tones[0]} d="M48 62C60 64 72 60 79 51C66 48 56 53 48 62Z" />
    <path className={tones[1]} d="M48 62C38 58 30 48 30 33C40 37 46 47 48 62Z" />
    <path className={tones[1]} d="M48 62C58 58 66 48 66 33C56 37 50 47 48 62Z" />
    <path className={tones[2]} d="M48 62C42 54 40 40 48 23C56 40 54 54 48 62Z" />
  </g>
);

/** Copper lota, tipped to pour, with its stream, a plate and kusha grass. */
const LotaPour = () => (
  <>
    <g transform="translate(33 46) rotate(40)">
      <path className="art-m" d="M-6-8H6V-4C12-2 15 3 15 9C15 17 8 22 0 22C-8 22-15 17-15 9C-15 3-12-2-6-4Z" />
      <rect className="art-g" x="-10.5" y="-13" width="21" height="5.5" rx="2.75" />
      <path className="art-sg" strokeWidth="3" d="M-12 4C-5 7.5 5 7.5 12 4" />
    </g>
    <path className="art-sg" strokeWidth="4.5" d="M50 38C57 44 59 54 58 66" />
    <path className="art-g" d="M51 56C52 59 50 61 48.5 60C47 59 48.5 57 51 56Z" />
    <path className="art-sg" strokeWidth="2.5" d="M68 70L73 55M71 70L79 60M65 70L66 53" />
    <ellipse className="art-m" cx="58" cy="72" rx="20" ry="5" />
    <ellipse className="art-gl" cx="58" cy="70.5" rx="14" ry="2" />
  </>
);

const star4 = (x: number, y: number, r: number) =>
  `M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z`;

const polar = (deg: number, r: number, cx = 48, cy = 48): [number, number] =>
  [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];

const rays = (from: number, to: number, step: number, r1: number, r2: number, cx = 48, cy = 48) => {
  const out: string[] = [];
  for (let a = from; a <= to + 0.01; a += step) {
    const [x1, y1] = polar(a, r1, cx, cy); const [x2, y2] = polar(a, r2, cx, cy);
    out.push(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`);
  }
  return out.join("");
};

/** An ID card body with a photo on the left and three lines (shared by the document pictures). */
const IdCard = ({ photo = "left" as "left" | "right", lines = true }) => {
  const px = photo === "left" ? 22 : 56;
  const lx = photo === "left" ? 44 : 22;
  return (
    <>
      <rect className="art-m" x="15" y="28" width="66" height="42" rx="6" />
      <rect className="art-g" x={px} y="36" width="18" height="22" rx="3" />
      <circle className="art-m" cx={px + 9} cy="43.5" r="4.2" />
      <path className="art-m" d={`M${px + 2.5} 58C${px + 2.5} 52 ${px + 5.5} 49.5 ${px + 9} 49.5C${px + 12.5} 49.5 ${px + 15.5} 52 ${px + 15.5} 58Z`} />
      {lines && <>
        <rect className="art-c" x={lx} y="38" width="30" height="4" rx="2" />
        <rect className="art-c" x={lx} y="47" width="22" height="4" rx="2" />
      </>}
    </>
  );
};

// ---------------------------------------------------------------- the 26 pujas

const PUJA: Record<string, ReactNode> = {
  // Kalash with coconut and mango leaves
  "satyanarayan-katha": <Kalash />,

  // House with a toran over the door
  "griha-pravesh": (
    <Fit k={0.97}>
      <rect className="art-g" x="26" y="44" width="44" height="32" />
      <path className="art-m" d="M17 47L48 19L79 47Z" />
      <circle className="art-gl" cx="48" cy="37" r="4.5" />
      <rect className="art-m" x="26" y="48" width="44" height="3" />
      {[30, 36, 42, 48, 54, 60, 66].map((x) => <path key={x} className="art-m" d={`M${x - 2.8} 50L${x} 57L${x + 2.8} 50Z`} />)}
      <path className="art-m" d="M40.5 76V65.5A7.5 7.5 0 0 1 55.5 65.5V76Z" />
      <rect className="art-m" x="21" y="75" width="54" height="5" rx="2.5" />
    </Fit>
  ),

  // A plate of modaks
  "ganesh-puja": (
    <>
      <Modak x={32} y={63} s={1.05} />
      <Modak x={64} y={63} s={1.05} />
      <path className="art-m" d="M18 64H78C76 71 64 76 48 76C32 76 20 71 18 64Z" />
      <rect className="art-g" x="16" y="62" width="64" height="5" rx="2.5" />
      <Modak x={48} y={69} s={1.3} tone="art-g" />
    </>
  ),

  // A row of diyas
  "lakshmi-puja": (
    <>
      <Diya x={27} y={64} s={0.82} />
      <Diya x={69} y={64} s={0.82} />
      <Diya x={48} y={55} s={1.05} />
      <rect className="art-g" x="24" y="75" width="48" height="4" rx="2" />
    </>
  ),

  // Shiva linga with a bilva leaf and a falling drop
  rudrabhishek: (
    <>
      <path className="art-m" d="M17 63C17 57 31 54 48 54C65 54 79 57 79 63C79 69 65 72 48 72C31 72 17 69 17 63Z" />
      <path className="art-m" d="M73 58L82 57.5V63.5L74 67Z" />
      <rect className="art-m" x="31" y="69" width="34" height="9" rx="3" />
      <rect className="art-g" x="25" y="60" width="46" height="3.5" rx="1.75" />
      <path className="art-g" d="M33 60V46C33 36.5 39.5 31 48 31C56.5 31 63 36.5 63 46V60Z" />
      <rect className="art-m" x="37" y="42" width="22" height="2.8" rx="1.4" />
      <rect className="art-m" x="37" y="47.5" width="22" height="2.8" rx="1.4" />
      <rect className="art-m" x="37" y="53" width="22" height="2.8" rx="1.4" />
      <circle className="art-m" cx="48" cy="48.9" r="2.8" />
      <path className="art-m" d="M48 34C44.5 29 44.5 22 48 17C51.5 22 51.5 29 48 34Z" />
      <path className="art-m" d="M48 34C42 35.5 35 33 31 28C38 25.5 44 28.5 48 34Z" />
      <path className="art-m" d="M48 34C54 35.5 61 33 65 28C58 25.5 52 28.5 48 34Z" />
      <path className="art-gl" d="M71 19C74 24 75 26 75 28A4 4 0 0 1 67 28C67 26 68 24 71 19Z" />
    </>
  ),

  // Trishul with a damru
  "mahamrityunjaya-jaap": (
    <>
      <rect className="art-m" x="45.5" y="34" width="5" height="44" rx="2.5" />
      <path className="art-m" d="M45.5 78L48 85L50.5 78Z" />
      <path className="art-m" d="M48 10L53.5 22L51 36H45L42.5 22Z" />
      <path className="art-m" d="M25 15L33 23C33 30 39 33 48 33C57 33 63 30 63 23L71 15C73 32 63 40 48 40C33 40 23 32 25 15Z" />
      <path className="art-g" d="M37 47H59L51.5 56.5L59 66H37L44.5 56.5Z" />
      <rect className="art-gl" x="36" y="45" width="24" height="3.5" rx="1.75" />
      <rect className="art-gl" x="36" y="64.5" width="24" height="3.5" rx="1.75" />
    </>
  ),

  // The nine planets around the sun
  "navagraha-shanti": (
    <>
      <circle className="art-sgl" strokeWidth="2.5" cx="48" cy="48" r="27" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => {
        const [x, y] = polar(a - 90, 27);
        return <circle key={a} className={i % 2 ? "art-g" : "art-m"} cx={x} cy={y} r={i % 2 ? 5 : 6} />;
      })}
      <path className="art-sg" strokeWidth="3" d={rays(0, 337.5, 45, 13, 17.5)} />
      <circle className="art-g" cx="48" cy="48" r="11" />
      <circle className="art-gl" cx="48" cy="48" r="5.5" />
    </>
  ),

  // Stepped kund with flames and the sruva ladle
  havan: (
    <>
      <HavanKund />
      <path className="art-sm" strokeWidth="4" d="M73 23L64 32" />
      <ellipse className="art-m" cx="61" cy="35.5" rx="5.5" ry="4" transform="rotate(-45 61 35.5)" />
    </>
  ),

  // Wedding mandap with the sacred fire
  vivah: (
    <Fit k={0.93}>
      <path className="art-m" d="M17 44C17 30 30 21 48 19C66 21 79 30 79 44Z" />
      <circle className="art-g" cx="48" cy="16" r="4" />
      {[24, 32, 40, 48, 56, 64, 72].map((x) => <circle key={x} className="art-g" cx={x} cy="44" r="4" />)}
      <rect className="art-m" x="22" y="44" width="6.5" height="30" />
      <rect className="art-m" x="67.5" y="44" width="6.5" height="30" />
      <path className="art-g" d="M28.5 49C37 57 59 57 67.5 49V53C59 61 37 61 28.5 53Z" />
      <Flame x={48} y={72} s={0.52} />
      <rect className="art-m" x="17" y="73" width="62" height="6" rx="3" />
    </Fit>
  ),

  // The naming: a hanging cradle (palna) with its blanket, and a small diya lit below it
  namkaran: (
    <Fit k={0.94}>
      <path className="art-sg" strokeWidth="2.8" d="M23 31L48 15L73 31" />
      <circle className="art-m" cx="48" cy="14" r="3.6" />
      <path className="art-gl" d="M31 43C32 35 40 31.5 48 34C54 31 62 34 65 43Z" />
      <path className="art-d" d="M48 34C52.5 35.5 55 38.5 55.5 43H50C50 39.5 49.5 36.5 48 34Z" />
      <path className="art-m" d="M19 29C21 37 25 42 31 43H65C71 42 75 37 77 29C79 47 67 59 48 59C29 59 17 47 19 29Z" />
      <circle className="art-g" cx="19.5" cy="29" r="3.8" />
      <circle className="art-g" cx="76.5" cy="29" r="3.8" />
      <rect className="art-g" x="29" y="42" width="38" height="4.5" rx="2.25" />
      <path className="art-sgl" strokeWidth="2.4" d="M27 50C38 55 58 55 69 50" />
      <circle className="art-c" cx="38" cy="50.8" r="1.5" /><circle className="art-c" cx="48" cy="52.4" r="1.5" /><circle className="art-c" cx="58" cy="50.8" r="1.5" />
      <Diya x={48} y={76} s={0.68} />
    </Fit>
  ),

  // Scissors with a lock of hair
  mundan: (
    <>
      <path className="art-sg" strokeWidth="3" d="M33 27C38 21 43 31 48 25C53 19 58 29 63 23" />
      <path className="art-m" d="M38 61L44.5 62L62 14Z" />
      <path className="art-m" d="M58 61L51.5 62L34 14Z" />
      <circle className="art-sg" strokeWidth="5.5" cx="37" cy="69" r="7.5" />
      <circle className="art-sg" strokeWidth="5.5" cx="59" cy="69" r="7.5" />
      <circle className="art-g" cx="48" cy="46" r="4" />
      <circle className="art-c" cx="48" cy="46" r="1.5" />
    </>
  ),

  // The first rice: a bowl of kheer on a banana leaf, a spoon resting in it, steam rising
  annaprashan: (
    <Fit k={0.96}>
      <g transform="translate(48 64) rotate(-12)">
        <path className="art-g" d="M-34 0C-21-14 21-14 34 0C21 14-21 14-34 0Z" />
        <path className="art-sgl" strokeWidth="2" d="M-31 0H31" />
        <path className="art-sgl" strokeWidth="1.6" d="M-25-2L-19-8M-25 2L-19 8M21-2L27-7M21 2L27 7" />
      </g>
      <path className="art-sm" strokeWidth="2.4" d="M39 40C36 35 42 32 39 26M47 39C44 34 50 31 47 25" />
      <path className="art-m" d="M28 48H68C67 60 59 67 48 67C37 67 29 60 28 48Z" />
      <rect className="art-m" x="40" y="64.5" width="16" height="5.5" rx="2" />
      <path className="art-sg" strokeWidth="2.4" d="M31.5 55C40 59 56 59 64.5 55" />
      <ellipse className="art-g" cx="48" cy="48" rx="20.5" ry="5" />
      <ellipse className="art-gl" cx="48" cy="47.6" rx="16.5" ry="3.3" />
      <ellipse className="art-d" cx="41" cy="47.6" rx="2" ry="1" /><ellipse className="art-d" cx="47" cy="46.8" rx="2" ry="1" /><ellipse className="art-d" cx="40" cy="49" rx="1.6" ry="0.8" />
      <path className="art-sg" strokeWidth="4" d="M53 47L67 29" />
      <circle className="art-g" cx="68" cy="27.5" r="3.4" />
    </Fit>
  ),

  // The sacred thread: the janeu looped over a small lota, beside the brahmachari's staff (danda)
  upanayana: (
    <>
      <path className="art-sm" strokeWidth="5" d="M70 22V76" />
      <circle className="art-g" cx="70" cy="20" r="3.8" />
      <rect className="art-g" x="66" y="34" width="8" height="4.5" rx="2" />
      <path className="art-g" d="M70 37L66.5 47H73.5Z" />
      <path className="art-m" d="M33 37H47V45C53 47 57 53 57 60C57 69 49.5 76 40 76C30.5 76 23 69 23 60C23 53 27 47 33 45Z" />
      <path className="art-d" d="M47 46C53 48.5 57 54 57 60C57 66 53.5 71.5 47.5 74C51 69 52 64 51.5 59C51 53.5 49.5 49 47 46Z" />
      <rect className="art-g" x="29.5" y="33.5" width="21" height="5" rx="2.5" />
      <path className="art-sg" strokeWidth="2.4" d="M25 55C32 58.5 48 58.5 55 55" />
      <path className="art-sg" strokeWidth="5" d="M34.5 41C24 50 25 70 39 72C53 74 55 55 45.5 41" />
      <path className="art-sd" strokeWidth="1.3" d="M34.5 41C24 50 25 70 39 72C53 74 55 55 45.5 41" />
      <circle className="art-g" cx="39" cy="72" r="4.4" />
      <circle className="art-gl" cx="39" cy="72" r="1.8" />
    </>
  ),

  // The house set on the vastu-purusha mandala (a 3 x 3 square seen in perspective)
  "vastu-shanti": (
    <>
      <path className="art-g" d="M18 67L48 55L78 67L48 79Z" />
      <path className="art-gl" d="M38 67L48 63L58 67L48 71Z" />
      <path className="art-sm" strokeWidth="1.8" d="M28 63L58 75M38 59L68 71M28 71L58 59M38 75L68 63" />
      <path className="art-sm" strokeWidth="2.4" d="M18 67L48 55L78 67L48 79Z" />
      <path className="art-m" d="M29 43L48 23L67 43Z" />
      <circle className="art-gl" cx="48" cy="35" r="3.6" />
      <rect className="art-g" x="34" y="43" width="28" height="18" />
      <rect className="art-m" x="34" y="43" width="28" height="3" />
      <path className="art-d" d="M54 46H62V61H54Z" />
      <path className="art-m" d="M43 61V54A5 5 0 0 1 53 54V61Z" />
      <rect className="art-m" x="31" y="60" width="34" height="3.5" rx="1.75" />
    </>
  ),

  // The goddess's crown (mukut)
  "durga-puja": (
    <>
      <path className="art-m" d="M27 64C27 52 28.5 44 32.5 35L40 42L48 12L56 42L63.5 35C67.5 44 69 52 69 64Z" />
      <circle className="art-g" cx="48" cy="12" r="4" />
      <circle className="art-g" cx="32.5" cy="34" r="3" />
      <circle className="art-g" cx="63.5" cy="34" r="3" />
      <path className="art-g" d="M48 40L54 49L48 58L42 49Z" />
      <circle className="art-gl" cx="37" cy="55" r="3.2" />
      <circle className="art-gl" cx="59" cy="55" r="3.2" />
      <rect className="art-g" x="23" y="62" width="50" height="10" rx="3" />
      {[31, 39.5, 48, 56.5, 65].map((x) => <circle key={x} className="art-m" cx={x} cy="67" r="2" />)}
    </>
  ),

  // The veena
  "saraswati-puja": (
    <Fit k={0.95}>
      <path className="art-sg" strokeWidth="7.5" d="M33 63L70 26" />
      <path className="art-sm" strokeWidth="2.2" d="M40.5 52.5L45.5 57.5M47 46L52 51M53.5 39.5L58.5 44.5M60 33L65 38" />
      <circle className="art-m" cx="74" cy="22" r="5" />
      <circle className="art-m" cx="60" cy="41" r="7.5" />
      <circle className="art-m" cx="31" cy="65" r="15" />
      <circle className="art-g" cx="31" cy="65" r="7" />
      <circle className="art-gl" cx="31" cy="65" r="3" />
    </Fit>
  ),

  // Water poured from a lota onto a plate with kusha grass
  "shraddh-pitru-tarpan": <LotaPour />,

  // The last rites: crossed logs with one small flame, and the clay pot of water
  "antim-sanskar": (
    <Fit k={0.86}>
      <Flame x={31} y={63} s={0.72} />
      <path className="art-sm" strokeWidth="6.5" d="M16 76L46 60M16 60L46 76" />
      <circle className="art-g" cx="16" cy="76" r="2.4" /><circle className="art-g" cx="46" cy="76" r="2.4" />
      <circle className="art-g" cx="16" cy="60" r="2.4" /><circle className="art-g" cx="46" cy="60" r="2.4" />
      <circle className="art-m" cx="64" cy="54" r="15" />
      <rect className="art-m" x="57.5" y="33" width="13" height="9" />
      <rect className="art-g" x="54" y="30" width="20" height="5" rx="2.5" />
      <path className="art-sg" strokeWidth="2.6" d="M50.5 54C55 57.5 73 57.5 77.5 54" />
      <path className="art-gl" d="M74 64C77 69 78 71 78 73A4 4 0 0 1 70 73C70 71 71 69 74 64Z" />
    </Fit>
  ),

  // A sprout on a mound of earth
  "bhoomi-pujan": (
    <Fit k={0.93}>
      <path className="art-sg" strokeWidth="4" d="M48 60V36" />
      <path className="art-g" d="M48 47C38 47 31 40 28 30C38 29 46 36 48 47Z" />
      <path className="art-g" d="M48 40C56 38 63 31 66 21C56 21 49 28 48 40Z" />
      <path className="art-m" d="M16 76C23 63 35 57 48 57C61 57 73 63 80 76Z" />
      <circle className="art-c" cx="36" cy="68" r="1.8" /><circle className="art-c" cx="50" cy="64" r="1.8" /><circle className="art-c" cx="60" cy="70" r="1.8" /><circle className="art-c" cx="44" cy="72" r="1.8" />
      <rect className="art-g" x="18" y="75" width="60" height="4" rx="2" />
    </Fit>
  ),

  // A car with a marigold garland
  "vahan-puja": (
    <>
      <path className="art-m" d="M14 62C14 56 18 54 24 53L33 42C35 40 37 39 41 39H59C63 39 65 40 68 43L76 52C80 53 82 56 82 62V66H14Z" />
      <path className="art-gl" d="M36 52L42 44H49V52Z" />
      <path className="art-gl" d="M53 52V44H59C61 44 62 45 64 47L68 52Z" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} className="art-g" cx={24 + i * 6} cy={56.5 + 3.5 * Math.sin((Math.PI * i) / 8)} r="2.4" />)}
      {[30, 66].map((x) => <g key={x}><circle className="art-bg" cx={x} cy="66" r="10" /><circle className="art-m" cx={x} cy="66" r="8" /><circle className="art-g" cx={x} cy="66" r="3.2" /></g>)}
    </>
  ),

  // Hanuman's mace (gada)
  "sundarkand-path": (
    <Fit k={0.91}>
      <path className="art-sg" strokeWidth="6.5" d="M45 50L27 78" />
      <path className="art-sm" strokeWidth="2.2" d="M33 64.5L38.5 68M30 69.5L35.5 73" />
      <circle className="art-g" cx="26" cy="80" r="4.5" />
      <circle className="art-m" cx="46" cy="49" r="5" />
      <path className="art-g" d="M56 13L60.5 22H51.5Z" />
      <circle className="art-m" cx="56" cy="36" r="15.5" />
      <ellipse className="art-sgl" strokeWidth="2.6" cx="56" cy="36" rx="6.5" ry="15" />
      <rect className="art-g" x="40.5" y="33" width="31" height="6" rx="3" />
    </Fit>
  ),

  // A shop with an awning and an opening ribbon
  "vyapar-udghatan": (
    <>
      <rect className="art-m" x="25" y="40" width="46" height="36" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i}>
        <rect className={i % 2 ? "art-gl" : "art-g"} x={20 + i * 8} y="27" width="8" height="12" />
        <circle className={i % 2 ? "art-gl" : "art-g"} cx={24 + i * 8} cy="39" r="4" />
      </g>)}
      <rect className="art-m" x="19" y="23" width="58" height="5" rx="2.5" />
      <rect className="art-c" x="33" y="50" width="30" height="26" />
      <rect className="art-g" x="17" y="57" width="62" height="4.5" rx="2" />
      <path className="art-g" d="M48 59L37 51.5V66.5Z" />
      <path className="art-g" d="M48 59L59 51.5V66.5Z" />
      <path className="art-g" d="M46.5 60L42 72L45.5 71L48.5 62Z" /><path className="art-g" d="M49.5 60L54 72L50.5 71L47.5 62Z" />
      <circle className="art-gl" cx="48" cy="59" r="3.2" />
    </>
  ),

  // A lotus over gold coins
  "varalakshmi-vratam": (
    <>
      <Lotus y={60} />
      <circle className="art-g" cx="34" cy="71" r="6.5" /><circle className="art-gl" cx="34" cy="71" r="3" />
      <circle className="art-g" cx="48" cy="74" r="6.5" /><circle className="art-gl" cx="48" cy="74" r="3" />
      <circle className="art-g" cx="62" cy="71" r="6.5" /><circle className="art-gl" cx="62" cy="71" r="3" />
    </>
  ),

  // Ganesha's homa: a small round fire bowl and one big modak beside it
  "ganapati-homa": (
    <Fit k={0.93}>
      <Flame x={33} y={56} s={0.82} />
      <path className="art-m" d="M16 55H50L46 69C44.5 73 39 75 33 75C27 75 21.5 73 20 69Z" />
      <rect className="art-g" x="14" y="52.5" width="38" height="5" rx="2.5" />
      <rect className="art-g" x="22" y="63" width="22" height="3.2" rx="1.6" />
      <Modak x={65} y={73} s={1.2} tone="art-g" />
      <rect className="art-m" x="50" y="72.5" width="30" height="4.5" rx="2.25" />
    </Fit>
  ),

  // The khadga (Kali's curved sword) with a small hibiscus at its hilt
  "kali-puja": (
    <Fit k={0.84}>
      <path className="art-m" d="M33 64C47 53 63 38 76 14C73 34 60 55 41 72Z" />
      <path className="art-sg" strokeWidth="2.4" d="M38 68C53 56 66 40 76 14" />
      <path className="art-sg" strokeWidth="5.5" d="M27 60L42 75" />
      <path className="art-sm" strokeWidth="6" d="M33 69L22 80" />
      <circle className="art-g" cx="20.5" cy="81.5" r="3.6" />
      {[0, 72, 144, 216, 288].map((a) => (
        <path key={a} className="art-g" transform={`translate(30 36) rotate(${a}) scale(0.55)`} d="M0 0C-9-4-13-15-8-21C-4-25.5 4-25.5 8-21C13-15 9-4 0 0Z" />
      ))}
      <circle className="art-m" cx="30" cy="36" r="3" />
    </Fit>
  ),

  // A cobra raised over its coils
  "kaal-sarp-dosh-shanti": (
    <Fit k={0.88}>
      <path className="art-sm" strokeWidth="10" d="M26 72C40 80 62 76 62 63C62 51 36 54 36 42C36 34 42 30 48 30" />
      <path className="art-m" d="M22 69L12 70L24 77Z" />
      <circle className="art-gl" cx="44" cy="76" r="2" /><circle className="art-gl" cx="58" cy="71" r="2" /><circle className="art-gl" cx="52" cy="57" r="2" /><circle className="art-gl" cx="38" cy="47" r="2" />
      <path className="art-m" d="M52 15C62 15 70 21 70 30C70 38 62 44 54 46C47 44 40 38 40 30C40 21 44 15 52 15Z" />
      <path className="art-g" d="M55 21C59 25 59 34 55 41C51 34 51 25 55 21Z" />
      <path className="art-sg" strokeWidth="2" d="M70 23L76 20M76 20L79 17M76 20L80 22" />
    </Fit>
  ),
};

export function PujaArt({ slug, size, label, className }: PujaArtProps) {
  return <Frame size={size} label={label} className={className}>{PUJA[slug] ?? <Kalash />}</Frame>;
}

// ---------------------------------------------------------------- stages

const STAGE: Record<string, ReactNode> = {
  // A profile card with a portrait
  profile: (
    <>
      <rect className="art-g" x="25" y="17" width="46" height="62" rx="8" />
      <rect className="art-c" x="41" y="22" width="14" height="3.5" rx="1.75" />
      <circle className="art-m" cx="48" cy="41" r="10" />
      <path className="art-m" d="M31 73C31 61 39 54.5 48 54.5C57 54.5 65 61 65 73Z" />
    </>
  ),
  // A shield with a tick
  identity: (
    <>
      <path className="art-m" d="M48 15L73 24V44C73 61 63 73 48 81C33 73 23 61 23 44V24Z" />
      <path className="art-g" d="M48 22L66 28.5V44C66 57 59 66 48 72.5Z" />
      <path className="art-sgl" strokeWidth="6.5" d="M36 47L45 56L61 38" />
    </>
  ),
  // An open book with chanting rising from it
  recitation: (
    <>
      <path className="art-sg" strokeWidth="4" d="M38 33C42 28 54 28 58 33M31 25C38 16 58 16 65 25" />
      <path className="art-m" d="M17 44C27 39 38 39 47 44V74C38 69 27 69 17 74Z" />
      <path className="art-m" d="M79 44C69 39 58 39 49 44V74C58 69 69 69 79 74Z" />
      <rect className="art-gl" x="23" y="51" width="18" height="3.4" rx="1.7" /><rect className="art-gl" x="23" y="59" width="14" height="3.4" rx="1.7" />
      <rect className="art-gl" x="55" y="51" width="18" height="3.4" rx="1.7" /><rect className="art-gl" x="55" y="59" width="14" height="3.4" rx="1.7" />
    </>
  ),
  // A page under a magnifying glass
  review: (
    <Fit k={0.87}>
      <rect className="art-m" x="21" y="16" width="40" height="54" rx="5" />
      <rect className="art-c" x="27" y="25" width="26" height="3.6" rx="1.8" />
      <rect className="art-c" x="27" y="33" width="20" height="3.6" rx="1.8" />
      <rect className="art-c" x="27" y="41" width="24" height="3.6" rx="1.8" />
      <path className="art-sg" strokeWidth="7" d="M68 67L78 77" />
      <circle className="art-gl" cx="59" cy="58" r="12" />
      <circle className="art-sg" strokeWidth="5" cx="59" cy="58" r="13" />
    </Fit>
  ),
};

export function StageArt({ stage, size, label, className }: StageArtProps) {
  return <Frame size={size} label={label} className={className}>{STAGE[stage]}</Frame>;
}

// ---------------------------------------------------------------- recitation hints and device check

const Mic = ({ tone = "art-m" }: { tone?: string }) => (
  <>
    <rect className={tone} x="37" y="14" width="22" height="36" rx="11" />
    <path className="art-sgl" strokeWidth="2.4" d="M42 25H54M42 31H54M42 37H54" />
    <path className="art-sg" strokeWidth="4.5" d="M29 41C29 53 37 60 48 60C59 60 67 53 67 41" />
    <path className="art-sg" strokeWidth="4.5" d="M48 60V73" />
    <rect className="art-g" x="36" y="72" width="24" height="5" rx="2.5" />
  </>
);

const HINT: Record<string, ReactNode> = {
  // Too quiet: a temple bell whose sound reaches only a little way (one ring, then faint dots)
  quiet: (
    <>
      <circle className="art-g" cx="38" cy="19" r="4" />
      <rect className="art-g" x="36" y="21" width="4" height="9" rx="2" />
      <path className="art-m" d="M23 62C23 47 27 31 38 29C49 31 53 47 53 62Z" />
      <path className="art-d" d="M44 32C49 37 52 48 53 62H47C47 50 46.5 40 44 32Z" />
      <rect className="art-g" x="27" y="43" width="22" height="3.6" rx="1.8" />
      <rect className="art-g" x="19" y="60" width="38" height="6" rx="3" />
      <circle className="art-g" cx="38" cy="71" r="4.6" />
      <path className="art-sg" strokeWidth="4" d="M61 41C65 45 65 55 61 59" />
      <path className="art-sg" strokeWidth="3.6" strokeDasharray="0.1 7.5" d="M68.5 35C75 42 75 58 68.5 65" />
      <path className="art-sg" strokeWidth="3.6" strokeDasharray="0.1 8.5" d="M76 31C82.5 40 82.5 60 76 69" />
    </>
  ),
  // Incomplete: three quarters of the ring done, the rest still dots
  incomplete: (
    <>
      <path className="art-sg" strokeWidth="8" d="M48 22A26 26 0 1 1 22 48" />
      {[202.5, 225, 247.5].map((a) => { const [x, y] = polar(a, 26); return <circle key={a} className="art-m" cx={x} cy={y} r="3.4" />; })}
      <rect className="art-m" x="42" y="34" width="12" height="20" rx="6" />
      <path className="art-sm" strokeWidth="3" d="M37 48C37 56 42 60 48 60C54 60 59 56 59 48M48 60V65" />
    </>
  ),
  // Did not match: an open book with a question mark
  mismatch: (
    <Fit k={0.94}>
      <path className="art-m" d="M15 42C25 37 36 37 46 42V74C36 69 25 69 15 74Z" />
      <path className="art-m" d="M81 42C71 37 60 37 50 42V74C60 69 71 69 81 74Z" />
      <rect className="art-gl" x="21" y="50" width="18" height="3.4" rx="1.7" /><rect className="art-gl" x="21" y="58" width="13" height="3.4" rx="1.7" />
      <rect className="art-gl" x="57" y="58" width="18" height="3.4" rx="1.7" /><rect className="art-gl" x="57" y="66" width="13" height="3.4" rx="1.7" />
      <circle className="art-g" cx="62" cy="30" r="14" />
      <path className="art-sm" strokeWidth="3.6" d="M57 26C57 20.5 67 20.5 67 26C67 30 62 30.5 62 35" />
      <circle className="art-m" cx="62" cy="39.5" r="2.2" />
    </Fit>
  ),
  mic: (
    <>
      <Mic />
      <path className="art-sg" strokeWidth="3.4" d="M20 22C15 29 15 37 20 44M76 22C81 29 81 37 76 44" />
    </>
  ),
  camera: (
    <>
      <path className="art-m" d="M35 33L40 24H56L61 33Z" />
      <rect className="art-m" x="16" y="31" width="64" height="43" rx="8" />
      <circle className="art-g" cx="48" cy="53" r="14.5" />
      <circle className="art-c" cx="48" cy="53" r="9.5" />
      <circle className="art-gl" cx="48" cy="53" r="4.5" />
      <rect className="art-gl" x="66" y="38" width="8" height="5" rx="2" />
    </>
  ),
  // More light: a glowing bulb
  light: (
    <>
      <path className="art-sm" strokeWidth="3.5" d={rays(180, 360, 30, 22, 29, 48, 40)} />
      <circle className="art-g" cx="48" cy="40" r="16" />
      <circle className="art-gl" cx="43" cy="35" r="5" />
      <path className="art-g" d="M39.5 51H56.5L54 60H42Z" />
      <rect className="art-m" x="40.5" y="59" width="15" height="12" rx="3" />
      <rect className="art-c" x="42.5" y="62.5" width="11" height="2" rx="1" />
      <rect className="art-m" x="44" y="70" width="8" height="5" rx="2.5" />
    </>
  ),
  // No internet: a diya waiting calmly under a cloud; the line from the cloud breaks off on the way
  offline: (
    <>
      <path className="art-m" d="M31 43C23 43 20.5 35 26.5 31.5C26 23 35 19 41 23.5C44 15.5 57 15 60.5 23C67.5 20.5 75 26.5 71.5 33C77.5 35 76 43 69.5 43Z" />
      <path className="art-d" d="M31 43C26.5 43 24 40 24.5 37C30 39.5 60 40 74 37.5C74.5 40.5 72.5 43 69.5 43Z" />
      <path className="art-sgl" strokeWidth="2.6" d="M33 31C35 28 39 27 42 28.5M52 26C55 24 59 24.5 61 27" />
      <path className="art-sg" strokeWidth="3.4" strokeDasharray="0.1 6.5" d="M48 47V50" />
      <Diya x={48} y={72} s={0.88} />
    </>
  ),
};

export function HintArt({ kind, size, label, className }: HintArtProps) {
  return <Frame size={size} label={label} className={className}>{HINT[kind]}</Frame>;
}

// ---------------------------------------------------------------- documents

const DOC: Record<string, ReactNode> = {
  // A locker holding a document
  digilocker: (
    <>
      <rect className="art-gl" x="32" y="15" width="32" height="24" rx="2.5" />
      <rect className="art-m" x="37" y="21" width="18" height="3" rx="1.5" />
      <rect className="art-m" x="37" y="27" width="13" height="3" rx="1.5" />
      <rect className="art-m" x="22" y="32" width="52" height="45" rx="7" />
      <circle className="art-g" cx="46" cy="54.5" r="11" />
      <circle className="art-m" cx="46" cy="54.5" r="4" />
      <path className="art-sm" strokeWidth="2.4" d="M46 44.5V47.5M46 61.5V64.5M36 54.5H39M53 54.5H56" />
      <rect className="art-g" x="63" y="47" width="4" height="15" rx="2" />
    </>
  ),
  aadhaar: (
    <>
      <IdCard />
      <rect className="art-g" x="44" y="56" width="30" height="7" rx="2" />
    </>
  ),
  pan: (
    <>
      <IdCard photo="right" />
      <path className="art-sg" strokeWidth="3" d="M22 61C26 55 29 63 33 58C36 55 38 61 46 58" />
    </>
  ),
  voter: (
    <>
      <IdCard lines={false} />
      <rect className="art-c" x="44" y="38" width="30" height="4" rx="2" />
      <circle className="art-g" cx="61" cy="56" r="8" />
      <path className="art-sm" strokeWidth="3" d="M57 56L60 59L65.5 53" />
    </>
  ),
  licence: (
    <>
      <IdCard lines={false} />
      <rect className="art-c" x="44" y="38" width="30" height="4" rx="2" />
      <circle className="art-sg" strokeWidth="3.2" cx="61" cy="57" r="8.5" />
      <circle className="art-g" cx="61" cy="57" r="3" />
      <path className="art-sg" strokeWidth="3" d="M53 57H69M61 57V65" />
    </>
  ),
  // A passport booklet with a globe
  passport: (
    <>
      <rect className="art-m" x="27" y="15" width="42" height="64" rx="5" />
      <rect className="art-g" x="27" y="15" width="6" height="64" rx="3" />
      <circle className="art-sg" strokeWidth="3" cx="50" cy="43" r="11" />
      <ellipse className="art-sg" strokeWidth="2.4" cx="50" cy="43" rx="5" ry="11" />
      <path className="art-sg" strokeWidth="2.4" d="M39 43H61" />
      <rect className="art-gl" x="40" y="62" width="20" height="4" rx="2" />
    </>
  ),
  // An ID card inside camera corners
  "id-photo": (
    <Fit k={0.88}>
      <g transform="translate(48 49) scale(0.8) translate(-48 -49)"><IdCard /></g>
      <path className="art-sg" strokeWidth="4.5" d="M16 30V22H24M72 22H80V30M80 68V76H72M24 76H16V68" />
    </Fit>
  ),
  // A phone with a face-on portrait
  selfie: (
    <>
      <rect className="art-m" x="29" y="13" width="38" height="70" rx="7" />
      <rect className="art-c" x="33.5" y="21" width="29" height="52" rx="3" />
      <circle className="art-gl" cx="48" cy="17" r="1.8" />
      <circle className="art-g" cx="48" cy="41" r="8" />
      <path className="art-g" d="M36 66C36 56 41 51.5 48 51.5C55 51.5 60 56 60 66Z" />
      <rect className="art-m" x="43" y="76" width="10" height="3" rx="1.5" />
    </>
  ),
  // A certificate with a seal and ribbons
  certificate: (
    <Fit k={0.96}>
      <rect className="art-gl" x="17" y="20" width="62" height="46" rx="3" />
      <rect className="art-m" x="25" y="28" width="46" height="4.5" rx="2.25" />
      <rect className="art-m" x="25" y="38" width="34" height="3.4" rx="1.7" />
      <rect className="art-m" x="25" y="46" width="26" height="3.4" rx="1.7" />
      <path className="art-m" d="M56 66L51 81L57 78L60 82L63 69Z" />
      <path className="art-m" d="M68 66L73 81L67 78L64 82L61 69Z" />
      <circle className="art-g" cx="62" cy="61" r="11" />
      <circle className="art-gl" cx="62" cy="61" r="5" />
    </Fit>
  ),
};

export function DocArt({ kind, size, label, className }: DocArtProps) {
  return <Frame size={size} label={label} className={className}>{DOC[kind] ?? <IdCard />}</Frame>;
}

// ---------------------------------------------------------------- payout

const PAY: Record<string, ReactNode> = {
  bank: (
    <Fit k={0.88}>
      <path className="art-m" d="M16 38L48 19L80 38Z" />
      <circle className="art-gl" cx="48" cy="31" r="4" />
      <rect className="art-m" x="19" y="38" width="58" height="6" rx="1.5" />
      {[25, 38, 52, 65].map((x) => <rect key={x} className="art-g" x={x} y="46" width="6.5" height="21" rx="1.5" />)}
      <rect className="art-m" x="19" y="67" width="58" height="6" rx="1.5" />
      <rect className="art-m" x="14" y="74" width="68" height="5" rx="2.5" />
    </Fit>
  ),
  // A phone sending rupees
  upi: (
    <>
      <rect className="art-m" x="29" y="13" width="38" height="70" rx="7" />
      <rect className="art-gl" x="33.5" y="21" width="29" height="52" rx="3" />
      <path className="art-sm" strokeWidth="3.4" d="M40 33H56M40 39.5H56M42 33C52 33 52 46 42 46L53 60" />
      <circle className="art-g" cx="48" cy="17" r="1.8" />
      <circle className="art-g" cx="69" cy="66" r="10" />
      <path className="art-sm" strokeWidth="3.4" d="M64 66H73M69.5 61.5L74 66L69.5 70.5" />
    </>
  ),
  // Later: a clock
  later: (
    <>
      <circle className="art-m" cx="48" cy="48" r="28" />
      <circle className="art-gl" cx="48" cy="48" r="22" />
      <path className="art-sm" strokeWidth="3" d="M48 29.5V33M66.5 48H63M48 66.5V63M29.5 48H33" />
      <path className="art-sm" strokeWidth="4.5" d="M48 48V35M48 48L58 54" />
      <circle className="art-g" cx="48" cy="48" r="4" />
    </>
  ),
};

export function PayArt({ kind, size, label, className }: PayArtProps) {
  return <Frame size={size} label={label} className={className}>{PAY[kind]}</Frame>;
}

// ---------------------------------------------------------------- puja categories

const CATEGORY: Record<string, ReactNode> = {
  // A puja thali with a diya and flowers
  puja: (
    <>
      <ellipse className="art-g" cx="48" cy="64" rx="31" ry="11" />
      <ellipse className="art-gl" cx="48" cy="62" rx="25" ry="7.5" />
      <Diya x={48} y={56} s={0.9} />
      {[[29, 61], [67, 61]].map(([x, y]) => <g key={x}>
        {[0, 72, 144, 216, 288].map((a) => { const [px, py] = polar(a - 90, 3.6, x, y); return <circle key={a} className="art-m" cx={px} cy={py} r="2.8" />; })}
        <circle className="art-g" cx={x} cy={y} r="2" />
      </g>)}
    </>
  ),
  // A book on its rehal stand
  path: (
    <>
      <path className="art-sm" strokeWidth="5.5" d="M33 52L62 79M63 52L34 79" />
      <path className="art-g" d="M16 32C26 27 37 27 47 32V58C37 53 26 53 16 58Z" />
      <path className="art-g" d="M80 32C70 27 59 27 49 32V58C59 53 70 53 80 58Z" />
      <rect className="art-m" x="22" y="38" width="18" height="3.2" rx="1.6" /><rect className="art-m" x="22" y="45" width="14" height="3.2" rx="1.6" />
      <rect className="art-m" x="56" y="38" width="18" height="3.2" rx="1.6" /><rect className="art-m" x="56" y="45" width="14" height="3.2" rx="1.6" />
    </>
  ),
  // The conch (shankh)
  shanti: (
    // The conch (shankh): stepped spiral spire on the left, knobs on the shoulder, the flared lip open on the right
    <g transform="translate(50 50) rotate(-20)">
      <path className="art-m" d="M-41-3L-31-8L-30-1Z" />
      <path className="art-m" d="M-32-9L-22-13L-20 4L-31 0Z" />
      <path className="art-m" d="M-23-14C-14-19-2-21 8-20C22-18 31-10 33 0C31 10 22 17 8 18C-4 19-14 15-21 6Z" />
      <path className="art-m" d="M-14-17L-11-24L-7-18ZM-3-19L1-26L4-19ZM8-19L13-25L15-18Z" />
      <path className="art-d" d="M-21 6C-14 15-4 19 8 18C22 17 31 10 33 0C24 8 12 10 0 9.5C-9 9-16 8-21 6Z" />
      <path className="art-sg" strokeWidth="2.6" d="M-31-7.5L-30-1M-22-12.5L-20.5 4M-11-17.5C-14-8-13 4-9 13" />
      <path className="art-gl" d="M8-16C22-15 31-7 31 0C30 8 21 15 8 15C15 7 15-8 8-16Z" />
      <path className="art-g" d="M8-16C13-9 13 8 8 15C5.5 7 5.5-8 8-16Z" />
    </g>
  ),
  homa: <HavanKund />,
  // A marigold garland
  sanskar: (
    <>
      {Array.from({ length: 16 }, (_, i) => { const [x, y] = polar(i * 22.5 - 90, 23, 48, 44); return <circle key={i} className={i % 2 ? "art-m" : "art-g"} cx={x} cy={y} r="5.2" />; })}
      <path className="art-g" d="M44 67H52L55 82H41Z" />
      <circle className="art-m" cx="48" cy="67" r="4.5" />
    </>
  ),
  pitru: <LotaPour />,
};

export function CategoryArt({ category, size, label, className }: CategoryArtProps) {
  return <Frame size={size} label={label} className={className}>{CATEGORY[category]}</Frame>;
}

// ---------------------------------------------------------------- time of day (weekly hours)

const TIME: Record<string, ReactNode> = {
  sunrise: (
    <Fit k={0.89}>
      <path className="art-sg" strokeWidth="4" d={rays(195, 345, 30, 21, 29, 48, 60)} />
      <circle className="art-g" cx="48" cy="60" r="16" />
      <path className="art-m" d="M12 64C24 58 36 61 48 60C60 59 72 58 84 64V74H12Z" />
      <rect className="art-g" x="30" y="69" width="36" height="3.6" rx="1.8" />
      <rect className="art-gl" x="38" y="76" width="20" height="3.6" rx="1.8" />
    </Fit>
  ),
  sun: (
    <>
      <path className="art-sm" strokeWidth="4.5" d={rays(0, 315, 45, 22, 30)} />
      <circle className="art-g" cx="48" cy="48" r="16" />
      <circle className="art-gl" cx="48" cy="48" r="8" />
    </>
  ),
  moon: (
    <>
      <circle className="art-g" cx="44" cy="50" r="24" />
      <circle className="art-bg" cx="58" cy="41" r="19" />
      <path className="art-m" d={star4(66, 64, 6)} />
      <path className="art-m" d={star4(71, 26, 4.5)} />
      <path className="art-m" d={star4(52, 20, 3.5)} />
    </>
  ),
};

export function TimeArt({ kind, size, label, className }: TimeArtProps) {
  return <Frame size={size} label={label} className={className}>{TIME[kind]}</Frame>;
}

// ---------------------------------------------------------------- small state marks

const MARK: Record<string, ReactNode> = {
  lock: (
    <>
      <path className="art-sg" strokeWidth="6.5" d="M35 46V36A13 13 0 0 1 61 36V46" />
      <rect className="art-m" x="26" y="44" width="44" height="34" rx="7" />
      <circle className="art-g" cx="48" cy="57" r="5" />
      <rect className="art-g" x="45.5" y="59" width="5" height="10" rx="2.5" />
    </>
  ),
  mic: <Mic />,
  tick: (
    <>
      <circle className="art-g" cx="48" cy="48" r="27" />
      <path className="art-sm" strokeWidth="7.5" d="M35 49L44.5 58.5L62 39" />
    </>
  ),
  // Being checked: an hourglass
  checking: (
    <>
      <path className="art-sm" strokeWidth="3.2" d="M35 25C35 40 45 44 45 48C45 52 35 56 35 71M61 25C61 40 51 44 51 48C51 52 61 56 61 71" />
      <path className="art-g" d="M39 31H57C56 38 51 42 48 45C45 42 40 38 39 31Z" />
      <rect className="art-g" x="47" y="45" width="2" height="18" rx="1" />
      <path className="art-g" d="M37 70C40 62 56 62 59 70Z" />
      <rect className="art-m" x="28" y="19" width="40" height="6" rx="3" />
      <rect className="art-m" x="28" y="71" width="40" height="6" rx="3" />
    </>
  ),
  // Verified: a gold lotus with a tick
  verified: (
    <>
      <Lotus y={64} tones={["art-gl", "art-g", "art-g"]} />
      {/* the tick badge is gold with a cream / deep tick, so it reads in both themes */}
      <circle className="art-bg" cx="66" cy="66" r="15" />
      <circle className="art-g" cx="66" cy="66" r="12" />
      <path className="art-sc" strokeWidth="4" d="M60 66L64.5 70.5L72 62" />
    </>
  ),
};

export function MarkArt({ kind, size, label, className }: MarkArtProps) {
  return <Frame size={size} label={label} className={className}>{MARK[kind]}</Frame>;
}

// ---------------------------------------------------------------- figures (gender choice)
// Head and shoulders. The kurta is the main tone, its fold the mid-tone (--art-mid), so the figure
// keeps its form in dark too, where the main tone turns cream. Skin and hair have their own tokens.

const Shoulders = () => (
  <>
    <rect className="art-skin" x="42.5" y="50" width="11" height="12" rx="3" />
    <path className="art-m" d="M23 80C25 67 34 60 48 60C62 60 71 67 73 80C64 86 32 86 23 80Z" />
    <path className="art-d" d="M58 61.5C65 64.5 71 71 73 80C70 82 66.5 83 63 83.5C63.5 75 62 67.5 58 61.5Z" />
  </>
);

const FIGURE: Record<string, ReactNode> = {
  // A man with a short crop, a tilak and an angavastram over one shoulder
  man: (
    <>
      <Shoulders />
      <path className="art-g" d="M32.5 64.5L39.5 61.5L60 84.5L51.5 85.5Z" />
      <ellipse className="art-skin" cx="48" cy="38" rx="12.5" ry="14.5" />
      <path className="art-hair" d="M35.2 37C34.5 26 40.5 21 48 21C55.5 21 61.5 26 60.8 37C58.5 31.5 54 29.5 48 29.5C42 29.5 37.5 31.5 35.2 37Z" />
      <rect className="art-g" x="46.5" y="30" width="3" height="8" rx="1.5" />
    </>
  ),
  // A woman with her hair in a bun, a bindi and a sari pallu over one shoulder
  woman: (
    <>
      <circle className="art-hair" cx="61.5" cy="26" r="6.5" />
      <ellipse className="art-hair" cx="48" cy="42" rx="15.5" ry="17" />
      <Shoulders />
      <path className="art-g" d="M27 72C31 65.5 38 61.5 45 61L37.5 84C32 83.5 27 82 23.5 80Z" />
      <path className="art-sd" strokeWidth="2" d="M44 63.5L37 83" />
      <ellipse className="art-skin" cx="48" cy="40" rx="12" ry="14" />
      <path className="art-hair" d="M35.8 39C35.5 29.5 41 24 48 24C55 24 60.5 29.5 60.2 39C57.5 34 53 32 48 32C43 32 38.5 34 35.8 39Z" />
      <circle className="art-g" cx="48" cy="37" r="2.3" />
    </>
  ),
  // Neutral: a plain shawl over both shoulders
  other: (
    <>
      <Shoulders />
      <path className="art-g" d="M30 66C36 61.5 42 60 48 60C54 60 60 61.5 66 66L60 70C56 67.5 52 66.5 48 66.5C44 66.5 40 67.5 36 70Z" />
      <ellipse className="art-skin" cx="48" cy="38.5" rx="12.5" ry="14" />
      <path className="art-hair" d="M35.5 36C35.5 27 41 22 48 22C55 22 60.5 27 60.5 36C57.5 32 53 30.5 48 30.5C43 30.5 38.5 32 35.5 36Z" />
      <circle className="art-g" cx="48" cy="35" r="2.3" />
    </>
  ),
};

export function FigureArt({ kind, size, label, className }: FigureArtProps) {
  return <Frame size={size} label={label} className={className}>{FIGURE[kind] ?? FIGURE.other}</Frame>;
}
