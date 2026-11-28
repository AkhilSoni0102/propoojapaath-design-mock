// #art: every drawing at 40, 56 and 96 px, on cream (default) or on the maroon surface.
// States: "cream" (default) and "maroon". Layout: bare (the screen draws everything).
import type { ReactNode } from "react";
import type { ScreenProps } from "../mock/registry";
import { useT, pick } from "../i18n";
import { PUJAS, PUJA_CATEGORIES } from "../data/pujas";
import {
  PujaArt, StageArt, HintArt, DocArt, PayArt, CategoryArt, TimeArt, MarkArt, FigureArt,
  STAGES_ART, HINT_KINDS, DOC_KINDS, PAY_KINDS, TIME_KINDS, MARK_KINDS, FIGURE_KINDS,
} from "./index";
import "./strings";
import "./art.css";

type Draw = (size: number) => ReactNode;
const SIZES = [96, 56, 40];

function Card({ name, draw }: { name: string; draw: Draw }) {
  return (
    <figure className="art-gal__card">
      <div className="art-gal__sizes">{SIZES.map((s) => <span key={s}>{draw(s)}</span>)}</div>
      <figcaption className="art-gal__cap">{name}</figcaption>
    </figure>
  );
}

function Section({ title, items }: { title: string; items: { key: string; name: string; draw: Draw }[] }) {
  return (
    <section className="art-gal__sec">
      <h2 className="art-gal__h2">{title} <span className="art-gal__count">{items.length}</span></h2>
      <div className="art-gal__grid">{items.map((i) => <Card key={i.key} name={i.name} draw={i.draw} />)}</div>
    </section>
  );
}

export function ArtGallery({ state, setState }: ScreenProps) {
  const t = useT();
  const maroon = state === "maroon";
  return (
    <main className={`art-gal${maroon ? " is-maroon" : ""}`}>
      <div className="art-gal__inner">
        <header className="art-gal__head">
          <MarkArt kind="verified" size={56} />
          <h1 className="art-gal__title">{t("art.gallery.title")}</h1>
        </header>
        <p className="art-gal__line">{t("art.gallery.line")}</p>
        <div className="art-gal__switch" role="group">
          <button type="button" className="art-gal__opt" aria-pressed={!maroon} onClick={() => setState("cream")}>{t("art.gallery.cream")}</button>
          <button type="button" className="art-gal__opt" aria-pressed={maroon} onClick={() => setState("maroon")}>{t("art.gallery.maroon")}</button>
        </div>
        <Section title={t("art.sec.pujas")} items={PUJAS.map((p) => ({ key: p.slug, name: pick(p.name), draw: (s) => <PujaArt slug={p.slug} size={s} /> }))} />
        <Section title={t("art.sec.categories")} items={PUJA_CATEGORIES.map((c) => ({ key: c.id, name: pick(c.name), draw: (s) => <CategoryArt category={c.id} size={s} /> }))} />
        <Section title={t("art.sec.stages")} items={STAGES_ART.map((k) => ({ key: k, name: t(`art.stage.${k}`), draw: (s) => <StageArt stage={k} size={s} /> }))} />
        <Section title={t("art.sec.hints")} items={HINT_KINDS.map((k) => ({ key: k, name: t(`art.hint.${k}`), draw: (s) => <HintArt kind={k} size={s} /> }))} />
        <Section title={t("art.sec.docs")} items={DOC_KINDS.map((k) => ({ key: k, name: t(`art.doc.${k}`), draw: (s) => <DocArt kind={k} size={s} /> }))} />
        <Section title={t("art.sec.pay")} items={PAY_KINDS.map((k) => ({ key: k, name: t(`art.pay.${k}`), draw: (s) => <PayArt kind={k} size={s} /> }))} />
        <Section title={t("art.sec.time")} items={TIME_KINDS.map((k) => ({ key: k, name: t(`art.time.${k}`), draw: (s) => <TimeArt kind={k} size={s} /> }))} />
        <Section title={t("art.sec.marks")} items={MARK_KINDS.map((k) => ({ key: k, name: t(`art.mark.${k}`), draw: (s) => <MarkArt kind={k} size={s} /> }))} />
        <Section title={t("art.sec.figures")} items={FIGURE_KINDS.map((k) => ({ key: k, name: t(`art.figure.${k}`), draw: (s) => <FigureArt kind={k} size={s} /> }))} />
      </div>
    </main>
  );
}
