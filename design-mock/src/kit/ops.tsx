// Ops console pieces, ported from reference/PPP_Mock/ops-console (OpsConsole.tsx + ops-console.css):
// the console top bar with the "Ops console" pill, the maroon grouped side list with icons and gold
// counts, tables, tabs, tiles, bars, note, history list, empty state, decision card, helping strip.
import { useState, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import { GlowLogo } from "./motion";
import { Button, IconButton } from "./controls";
import { AvatarMenu, type MenuItem } from "./chrome";
import { StatusBadge } from "./surfaces";
import type { Tone } from "../data/status";

/** One bar across the top: glowing logo, name and the "Ops console" pill; the gold-ringed avatar menu. */
export function ConsoleTopBar({ name, sub, menu, onBrand, onMenu, end }: { name: string; sub?: string; menu: MenuItem[]; onBrand?: () => void; onMenu?: () => void; end?: ReactNode }) {
  return (
    <header className="oc-top">
      {onMenu && <span className="oc-narrow"><IconButton icon="menu" label="Menu" onClick={onMenu} /></span>}
      <button type="button" className="oc-brand" onClick={onBrand}>
        <GlowLogo size={34} />
        <span className="oc-brand__name">ProPoojaPaath</span>
        <small className="oc-pill"><span className="oc-pill__long">Ops console</span><span className="oc-pill__short">Ops</span></small>
      </button>
      <span className="k-grow" />
      {end}
      <AvatarMenu name={name} sub={sub} items={menu} />
    </header>
  );
}

export interface SideItem { id: string; label: string; icon: IconName; count?: number; on?: boolean; onClick: () => void }
export interface SideGroup { id: string; label: string; items: SideItem[] }

/** The maroon side list, in groups (Work, Content, Insights, Settings), an icon on every item, a gold count on queues. */
export function SideList({ groups, footer }: { groups: SideGroup[]; footer?: ReactNode }) {
  return (
    <nav className="oc-side" aria-label="Portal menu">
      {groups.filter((g) => g.items.length).map((g) => (
        <div key={g.id} className="oc-side__group">
          <p className="oc-side__label">{g.label}</p>
          {g.items.map((it) => (
            <button key={it.id} type="button" className={it.on ? "is-current" : ""} aria-current={it.on ? "page" : undefined} onClick={it.onClick}>
              <Icon name={it.icon} size={20} />
              <span className="oc-side__text">{it.label}</span>
              {it.count ? <span className="oc-count">{it.count}</span> : null}
            </button>
          ))}
        </div>
      ))}
      {footer && <div className="oc-side__foot">{footer}</div>}
    </nav>
  );
}

/** Page heading with optional muted line and actions on the right. */
export function PageHead({ title, note, actions, back }: { title: string; note?: string; actions?: ReactNode; back?: { label: string; onClick: () => void } }) {
  return (
    <div className="oc-head">
      {back && <button type="button" className="oc-backlink" onClick={back.onClick}><Icon name="back" size={18} />{back.label}</button>}
      <div className="oc-head__row">
        <h1>{title}</h1>
        {note && <p className="oc-muted">{note}</p>}
        <span className="k-grow" />
        {actions}
      </div>
    </div>
  );
}

export interface Column<T> { key: string; label: string; render: (row: T) => ReactNode; width?: string; align?: "left" | "right" }

/** A table in a rounded surface card with line dividers. Where its card is narrow (a phone, or the tab
 *  column beside the review checklist) each row stacks: the first cell as the row's title, then each
 *  other cell under its column name (ops.css, container "table"). The roles keep it a table to a
 *  screen reader once the rows are drawn as blocks. */
export function Table<T>({ columns, rows, rowKey, onRow, plain = false, caption }: { columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string; onRow?: (r: T) => void; plain?: boolean; caption?: string }) {
  return (
    <div className={plain ? "oc-tablewrap is-plain" : "oc-tablewrap"} tabIndex={0} role="region" aria-label={caption ?? "Table"}>
      <table className={`oc-table oc-table--stack${plain ? " oc-table--plain" : ""}`} role="table">
        <thead role="rowgroup"><tr role="row">{columns.map((c) => <th key={c.key} role="columnheader" style={{ width: c.width, textAlign: c.align }}>{c.label}</th>)}</tr></thead>
        <tbody role="rowgroup">
          {rows.map((r) => (
            <tr key={rowKey(r)} role="row" className={onRow ? "is-link" : ""} onClick={onRow ? () => onRow(r) : undefined}>
              {columns.map((c) => <td key={c.key} role="cell" data-label={c.label || undefined} style={{ textAlign: c.align }}>{c.render(r)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function PlainTable<T>(p: { columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string; caption?: string }) {
  return <Table {...p} plain />;
}

/** Pill tabs (aria tablist). */
export function Tabs({ tabs, value, onChange, label }: { tabs: { id: string; label: string; count?: number }[]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div className="oc-tabs" role="tablist" aria-label={label}>
      {tabs.map((x) => (
        <button key={x.id} type="button" role="tab" aria-selected={x.id === value} onClick={() => onChange(x.id)}>
          {x.label}{x.count ? <span className="oc-count">{x.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

/** Number tiles (dashboard). */
export function StatTiles({ tiles }: { tiles: { label: string; value: string | number; note?: string; icon?: IconName; onClick?: () => void }[] }) {
  return (
    <div className="oc-tiles">
      {tiles.map((x) => {
        const inner = <>{x.icon && <span className="k-iconcircle"><Icon name={x.icon} /></span>}<span className="oc-tile__label">{x.label}</span><strong>{x.value}</strong>{x.note && <small>{x.note}</small>}</>;
        return x.onClick
          ? <button key={x.label} type="button" className="oc-tile is-link" onClick={x.onClick}>{inner}</button>
          : <div key={x.label} className="oc-tile">{inner}</div>;
      })}
    </div>
  );
}

/** Horizontal bars with a label and a count (status counts, funnel, pass rates). */
export function Bars({ rows, max, onRow, unit = "" }: { rows: { label: string; value: number; tone?: Tone }[]; max?: number; onRow?: (label: string) => void; unit?: string }) {
  const m = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="oc-bars">
      {rows.map((r) => {
        const inner = <><span className="oc-bars__label">{r.label}</span><i><b className={`is-${r.tone ?? "neutral"}`} style={{ width: `${(100 * r.value) / m}%` }} /></i><strong>{r.value}{unit}</strong></>;
        return <li key={r.label}>{onRow ? <button type="button" onClick={() => onRow(r.label)}>{inner}</button> : <div className="oc-bars__row">{inner}</div>}</li>;
      })}
    </ul>
  );
}

/** A soft-gold note box. */
export function Note({ children, icon = "info" }: { children: ReactNode; icon?: IconName }) {
  return <p className="oc-note"><Icon name={icon} size={20} /><span>{children}</span></p>;
}

/** History list: who did what, when, with a badge. */
export function HistoryList({ items }: { items: { when: string; who: string; what: string; tone?: Tone; badge?: string; note?: string }[] }) {
  return (
    <ul className="oc-history">
      {items.map((x, i) => (
        <li key={i}>
          <span className="oc-history__when">{x.when} {"·"} {x.who}</span>
          <span className="oc-history__what">{x.badge && <StatusBadge label={x.badge} tone={x.tone} />}{x.what}</span>
          {x.note && <p>{x.note}</p>}
        </li>
      ))}
    </ul>
  );
}

/** Dashed empty state. */
export function EmptyState({ title, note, icon = "inbox", action }: { title: string; note?: string; icon?: IconName; action?: ReactNode }) {
  return (
    <div className="oc-empty">
      <span className="k-iconcircle k-iconcircle--lg"><Icon name={icon} size={30} /></span>
      <strong>{title}</strong>
      {note && <p>{note}</p>}
      {action}
    </div>
  );
}

export type Decision = "approve" | "changes" | "reject";

/**
 * The review decision card: Approve needs no reason; Ask for changes needs the sections to fix and a
 * short message; Not approved needs a reason. After a decision it shows the outcome, not the buttons.
 */
export function DecisionCard({ sections, onDecide, decided }: { sections: { id: string; label: string }[]; onDecide?: (d: Decision, detail: { sections: string[]; message: string }) => void; decided?: { decision: Decision; when: string; who: string } }) {
  const [mode, setMode] = useState<Decision | null>(null);
  const [marked, setMarked] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  if (decided) {
    const label = decided.decision === "approve" ? "Approved" : decided.decision === "changes" ? "Changes asked" : "Not approved";
    return (
      <section className="oc-card oc-decision">
        <h2>Decision</h2>
        <StatusBadge label={label} tone={decided.decision === "approve" ? "good" : decided.decision === "changes" ? "waiting" : "attention"} />
        <p className="oc-muted">{decided.who}, {decided.when}</p>
      </section>
    );
  }
  const submit = () => {
    if (!mode) return;
    if (mode === "changes" && (!marked.length || !message.trim())) { setError("Mark at least one part to fix and write a short message."); return; }
    if (mode === "reject" && !message.trim()) { setError("Write the reason. The pandit will see it."); return; }
    setError("");
    onDecide?.(mode, { sections: marked, message });
  };
  return (
    <section className="oc-card oc-decision">
      <h2>Decision</h2>
      <div className="oc-row">
        <Button variant="primary" label="Approve" icon="check" onClick={() => { setMode("approve"); onDecide?.("approve", { sections: [], message: "" }); }} />
        <Button variant={mode === "changes" ? "small" : "small"} className={mode === "changes" ? "is-pressed" : ""} label="Ask for changes" icon="edit" onClick={() => setMode("changes")} aria-pressed={mode === "changes"} />
        <Button variant="danger" label="Not approved" onClick={() => setMode("reject")} aria-pressed={mode === "reject"} />
      </div>
      {mode === "changes" && (
        <fieldset className="oc-fieldset">
          <legend>Parts to fix (his next-step card takes him there)</legend>
          {sections.map((s) => (
            <label key={s.id} className="oc-check"><input type="checkbox" checked={marked.includes(s.id)} onChange={() => setMarked(marked.includes(s.id) ? marked.filter((x) => x !== s.id) : [...marked, s.id])} />{s.label}</label>
          ))}
        </fieldset>
      )}
      {(mode === "changes" || mode === "reject") && (
        <>
          <label className="oc-field">{mode === "changes" ? "Message to the pandit" : "Reason (the pandit sees it)"}
            <textarea className="oc-input oc-input--area" value={message} onChange={(e) => setMessage(e.target.value)} />
          </label>
          {error && <p className="oc-error" role="alert">{error}</p>}
          <Button variant="primary" label={mode === "changes" ? "Send to the pandit" : "Confirm: not approved"} onClick={submit} />
        </>
      )}
    </section>
  );
}

/** The gold strip over a pandit's own screens while support helps him (decisions: Helping a pandit). */
export function HelpingStrip({ who, hoursLeft, onEnd }: { who: string; hoursLeft: number; onEnd: () => void }) {
  return (
    <div className="oc-helping" role="status">
      <Icon name="headset" size={22} />
      <span className="k-grow">Helping {who}, {hoursLeft} hours left</span>
      <Button variant="small" label="End session" onClick={onEnd} />
    </div>
  );
}

/** Shown under 760px on pages that are not one of the daily queues. `queues` names only the phone
 *  pages the signed-in role may open; `onQueue` opens the first of them. */
export function NeedsComputer({ queues = [], onQueue }: { queues?: string[]; onQueue?: () => void }) {
  const list = queues.length <= 1 ? queues.join("") : `${queues.slice(0, -1).join(", ")} and ${queues[queues.length - 1]}`;
  return (
    <div className="oc-empty">
      <span className="k-iconcircle k-iconcircle--lg"><Icon name="browser" size={30} /></span>
      <strong>Please open this page on a computer</strong>
      <p>{queues.length ? `On a phone you can open ${list}.` : "Your pages open on a computer."}</p>
      {onQueue && queues.length > 0 && <Button variant="primary" label={queues.length === 1 ? `Go to ${queues[0]}` : "Go to the queues"} onClick={onQueue} />}
    </div>
  );
}
