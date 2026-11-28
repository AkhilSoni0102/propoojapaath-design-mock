// Local pieces for the "about you" steps. Candidates for the kit (see the builder report):
// SaveFooter (Save / Saving / Saved, one size), PickTile (a compact tile), Mark, PickerRow and
// PickerSheet (search + common tiles + "I am not sure").
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, Icon, Input, Sheet, useMotionTimer, type IconName } from "../../kit";
import { useT, pick } from "../../i18n";
import type { Option } from "./data";

// ---------------------------------------------------------------- save flow

export type Phase = "idle" | "saving" | "saved";

/** Save -> Saving (turning mandala in the button) -> Saved (tick) -> next step. Reduced motion and
 *  settle() skip the waits. A "saved" preset (the registry state) shows Saved and does not move on. */
export function useSave(initial: Phase, onDone: () => void) {
  const [phase, setPhase] = useState<Phase>(initial);
  const tapped = useRef(false);
  useEffect(() => { setPhase(initial); tapped.current = false; }, [initial]);
  const step = () => {
    if (phase === "saving") setPhase("saved");
    else if (phase === "saved" && tapped.current) { tapped.current = false; onDone(); }
  };
  useMotionTimer(step, phase === "saving" ? 800 : 650, [phase], step);
  const save = () => {
    if (phase === "saved") { tapped.current = false; onDone(); return; }
    if (phase !== "idle") return;
    tapped.current = true;
    setPhase("saving");
  };
  /** Any edit after "Saved" brings the button back to "Save and continue". */
  const touch = () => { if (phase === "saved" && !tapped.current) setPhase("idle"); };
  return { phase, save, touch };
}

/** The step footer with one gold button that keeps its size through Save / Saving / Saved. */
export function SaveFooter({ phase, onSave, error, secondary }: { phase: Phase; onSave: () => void; error?: string; secondary?: ReactNode }) {
  const t = useT();
  // The tick sits inside the "Saved" label (not in the icon slot) so it stays next to the word.
  const labels = [t("kit.saveContinue"), t("kit.saving"), `✓ ${t("kit.saved")}`];
  const label = phase === "saving" ? labels[1] : phase === "saved" ? labels[2] : labels[0];
  return (
    <>
      {error && <p className="k-field__error about-foot__err" role="alert"><Icon name="info" size={18} />{error}</p>}
      <div className="k-actions">
        {secondary}
        <Button variant="primary" className="about-save" label={label} labels={labels} busy={phase === "saving"} onClick={onSave} />
      </div>
    </>
  );
}

// ---------------------------------------------------------------- question header and tiles

/** A question heading: an icon in a soft-gold circle and a few words. */
export function Q({ icon, label, id, attention }: { icon: IconName; label: string; id?: string; attention?: boolean }) {
  return (
    <h2 className={`about-q${attention ? " is-attention" : ""}`} id={id}>
      <span className="k-iconcircle"><Icon name={icon} size={22} /></span>
      <span>{label}</span>
    </h2>
  );
}

/** A compact tile: a picture or icon over a short word; selected = gold border and a tick. */
export function PickTile({ pic, label, sub, on, onClick, lang, wide = false, role = "radio" }: {
  pic?: ReactNode; label: string; sub?: string; on: boolean; onClick: () => void; lang?: string; wide?: boolean; role?: "radio" | "checkbox";
}) {
  return (
    <button type="button" role={role} aria-checked={on} className={`about-tile${on ? " is-on" : ""}${wide ? " is-wide" : ""}`} onClick={onClick}>
      {on && <span className="about-tile__tick" aria-hidden="true"><Icon name="check" size={16} /></span>}
      {pic && <span className="about-tile__pic">{pic}</span>}
      <span className="about-tile__label" lang={lang}>{label}</span>
      {sub && <span className="about-tile__sub">{sub}</span>}
    </button>
  );
}

/** A few letters in a soft-gold circle (a Veda's or a rishi's first letter). */
export function Mark({ text }: { text: string }) {
  return <span className="about-mark" aria-hidden="true" lang="hi">{text}</span>;
}

export const optionPic = (o: Option) => (o.mark ? <Mark text={o.mark} /> : o.icon ? <span className="k-iconcircle"><Icon name={o.icon} size={22} /></span> : null);

// ---------------------------------------------------------------- searchable picker

/** A chosen value: an option id, "unsure", "custom:<text>", or "" for nothing yet. */
export function valueLabel(v: string, list: Option[], t: (k: string) => string): string {
  if (!v) return "";
  if (v === "unsure") return t("about.notSure");
  if (v.startsWith("custom:")) return v.slice(7);
  const o = list.find((x) => x.id === v);
  return o ? pick(o.name) : v;
}

/** A row that opens a picker: icon, the question, and the answer (or "Choose"). */
export function PickerRow({ icon, label, value, onClick, attention, badge }: { icon: IconName; label: string; value: string; onClick: () => void; attention?: boolean; badge?: string }) {
  const t = useT();
  return (
    <button type="button" className={`about-prow${attention ? " is-attention" : ""}${value ? " is-set" : ""}`} onClick={onClick}>
      <span className="k-iconcircle"><Icon name={icon} size={22} /></span>
      <span className="about-prow__text">
        <span className="about-prow__q">{label}{badge && <b className="about-prow__badge">{badge}</b>}</span>
        <span className="about-prow__a">{value || t("about.choose")}</span>
      </span>
      <span className="about-prow__end" aria-hidden="true">{value ? <Icon name="check" size={18} /> : <Icon name="chevron" size={20} />}</span>
    </button>
  );
}

/**
 * The searchable list in a bottom sheet: a search box, "I am not sure" (always there), the common
 * answers as tiles, then every answer as a row. Typing filters the rows; an unknown name can be added.
 */
export function PickerSheet({ open, title, list, common, value, onPick, onClose, allowAdd = false, initialQuery = "" }: {
  open: boolean; title: string; list: Option[]; common: number; value: string; onPick: (v: string) => void; onClose: () => void; allowAdd?: boolean; initialQuery?: string;
}) {
  const t = useT();
  const [q, setQ] = useState(initialQuery);
  useEffect(() => { if (open) setQ(initialQuery); }, [open, initialQuery]);
  const needle = q.trim().toLowerCase();
  const hits = needle ? list.filter((o) => o.name.en.toLowerCase().includes(needle) || o.name.hi.includes(q.trim())) : list.slice(common);
  const choose = (v: string) => { onPick(v); onClose(); };
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="about-picker">
        <Input label={t("about.search")} icon="search" value={q} placeholder={t("about.searchPh")} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className={`about-unsure${value === "unsure" ? " is-on" : ""}`} onClick={() => choose("unsure")}>
          <span className="k-iconcircle"><Icon name="help" size={22} /></span>
          <span>{t("about.notSure")}</span>
          {value === "unsure" && <Icon name="check" size={18} />}
        </button>
        {!needle && (
          <div className="about-tiles is-common">
            {list.slice(0, common).map((o) => (
              <PickTile key={o.id} pic={optionPic(o)} label={pick(o.name)} on={value === o.id} onClick={() => choose(o.id)} />
            ))}
          </div>
        )}
        {!needle && <p className="about-picker__all">{t("about.all")}</p>}
        <div className="about-list" role="radiogroup" aria-label={title}>
          {hits.map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className={`about-list__row${value === o.id ? " is-on" : ""}`} onClick={() => choose(o.id)}>
              {optionPic(o)}
              <span>{pick(o.name)}</span>
              {value === o.id && <Icon name="check" size={18} />}
            </button>
          ))}
          {needle && allowAdd && !hits.some((o) => o.name.en.toLowerCase() === needle) && (
            <button type="button" className="about-list__row is-add" onClick={() => choose(`custom:${q.trim()}`)}>
              <span className="k-iconcircle"><Icon name="plus" size={22} /></span>
              <span>{t("about.add", { q: q.trim() })}</span>
            </button>
          )}
        </div>
      </div>
    </Sheet>
  );
}
