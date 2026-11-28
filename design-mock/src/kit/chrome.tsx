// App chrome: top bars (phone and 760px+), bottom tabs, the step shell, the globe button with the
// twelve-language list, the bell with its gold count, and the avatar menu.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import { GlowLogo, RiderBar } from "./motion";
import { Button, IconButton, SpeakerButton } from "./controls";
import { Avatar, Sheet } from "./surfaces";
import { useT } from "../i18n";
import { LANGUAGES } from "../data/languages";
import { useSystemBack } from "../mock/back";
import { usePlatform, getState, setState, useMock } from "../mock/store";
import { go } from "../mock/router";

/** The bell: outline bell in a 48px target, gold count (9+ cap), one swing when the count grows. */
export function Bell({ count, onClick }: { count: number; onClick?: () => void }) {
  const t = useT();
  const [ring, setRing] = useState(0);
  const last = useRef(count);
  useEffect(() => { if (count > last.current) setRing((x) => x + 1); last.current = count; }, [count]);
  return (
    <button type="button" className="k-bell" onClick={onClick} aria-label={count ? t("kit.updatesUnread", { n: count }) : t("kit.updates")}>
      <span key={ring} className={ring ? "k-swing" : undefined}><Icon name="bell" size={26} /></span>
      {count > 0 && <b key={count} aria-hidden="true">{count > 9 ? "9+" : count}</b>}
    </button>
  );
}

/** The twelve languages, each in its own script, a speaker on every row. */
export function LanguageList({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const t = useT();
  // The chosen language is always in view: when the list opens (or the language is set from
  // anywhere but this list) and it is not among the first rows, it moves to the top of the list.
  // A tap in the list never moves anything.
  const FIRST_ROWS = 6;
  const tapped = useRef(false);
  const lift = (v: string) => {
    const i = LANGUAGES.findIndex((l) => l.code === v);
    return i >= FIRST_ROWS ? [LANGUAGES[i], ...LANGUAGES.filter((_, k) => k !== i)] : LANGUAGES;
  };
  const [order, setOrder] = useState(() => lift(value));
  useEffect(() => {
    if (tapped.current) { tapped.current = false; return; }
    if (order.findIndex((l) => l.code === value) >= FIRST_ROWS) setOrder(lift(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <div className="k-langs" role="radiogroup" aria-label={t("kit.chooseLanguage")}>
      {order.map((l) => {
        const on = l.code === value;
        return (
          <div key={l.code} className={`k-langrow${on ? " is-on" : ""}`}>
            <button type="button" role="radio" aria-checked={on} className="k-langrow__pick" lang={l.code} onClick={() => { tapped.current = true; onChange(l.code); }}>
              <span className="k-radio" aria-hidden="true" />
              <span className="k-langrow__name">{l.name}</span>
            </button>
            <SpeakerButton />
          </div>
        );
      })}
    </div>
  );
}
/** The globe button; opens the language list in a sheet. */
export function GlobeButton({ value, onChange, showName = false }: { value: string; onChange: (code: string) => void; showName?: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const name = LANGUAGES.find((l) => l.code === value)?.name ?? value;
  return (
    <>
      {showName
        ? <button type="button" className="k-globe is-named" onClick={() => setOpen(true)} aria-label={`${t("kit.language")}: ${name}`}><Icon name="globe" size={22} /><span lang={value}>{name}</span></button>
        : <IconButton icon="globe" label={`${t("kit.language")}: ${name}`} onClick={() => setOpen(true)} className="k-globe" />}
      <Sheet open={open} onClose={() => setOpen(false)} title={t("kit.chooseLanguage")}>
        <LanguageList value={value} onChange={(c) => { onChange(c); setOpen(false); }} />
      </Sheet>
    </>
  );
}

/** Is the screen dark now (the mock's own choice, or the device's when it is on Auto)? */
function isDark(): boolean {
  const m = getState().theme;
  if (m !== "auto") return m === "dark";
  try { return !!window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches; } catch { return false; }
}

/** The sun or the moon: a light or dark screen (the sun shows on a dark screen, the moon on a light one). */
export function AppearanceButton() {
  const t = useT();
  useMock(); // redraw when the theme changes from the mock bar
  const dark = isDark();
  return (
    <IconButton icon={dark ? "sun" : "moon"} label={dark ? t("kit.toLight") : t("kit.toDark")}
      onClick={() => setState({ theme: dark ? "light" : "dark" })} />
  );
}

/** `line`: a thin divider above this entry. */
export interface MenuItem { label: string; icon?: IconName; onClick: () => void; line?: boolean }

/** The photo circle that opens a small menu (wide top bar). */
export function AvatarMenu({ name, sub, items }: { name: string; sub?: string; items: MenuItem[] }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [open]);
  return (
    <div className="k-menu" ref={box}>
      <button type="button" className="k-menu__btn" aria-haspopup="menu" aria-expanded={open} aria-label={`${t("kit.menuOpen")}: ${name}`} onClick={() => setOpen(!open)}>
        <Avatar name={name} size={44} />
      </button>
      {open && (
        <div className="k-menu__list" role="menu" aria-label={t("kit.menuOpen")}>
          <div className="k-menu__head"><strong>{name}</strong>{sub && <small className="k-nowrap">{sub}</small>}</div>
          {items.map((it) => (
            <div key={it.label} className="k-menu__item" role="none">
              {it.line && <hr className="k-menu__line" />}
              <button type="button" role="menuitem" onClick={() => { setOpen(false); it.onClick(); }}>
                {it.icon && <Icon name={it.icon} size={20} />}{it.label}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export interface TopTab { id: string; label: string; on: boolean; onClick: () => void }

/**
 * The pandit top bar, sticky. Phone (under 760px): logo + name, or Back + title on inner pages;
 * the globe next to the bell. 760px+: logo + name, the four tabs as pill links, globe, bell, avatar menu.
 */
export function TopBar({ title, titleIsHeading = false, onBack, onHome, tabs = [], lang, onLang, unread = 0, onBell, avatarName, avatarSub, menu = [], showBell = true }: {
  /** titleIsHeading: the phone bar's title is the page's h1 (an inner page that draws no heading of its own). */
  title?: string; titleIsHeading?: boolean; onBack?: () => void; onHome?: () => void; tabs?: TopTab[]; lang: string; onLang: (c: string) => void;
  unread?: number; onBell?: () => void; avatarName: string; avatarSub?: string; menu?: MenuItem[]; showBell?: boolean;
}) {
  const t = useT();
  const inner = !!onBack;
  const brand = (
    <button type="button" className="k-top__brand" onClick={onHome} aria-label={t("kit.brand")}>
      <GlowLogo size={34} className="k-top__logo" />
      <span className="k-top__name">{t("kit.brand")}</span>
    </button>
  );
  return (
    <header className="k-top">
      {inner ? (
        <>
          <span className="k-narrow">
            <span className="k-top__lead">
              <IconButton icon="back" label={t("kit.back")} onClick={onBack} variant="outline" />
              {titleIsHeading ? <h1 className="k-top__title">{title}</h1> : <span className="k-top__title">{title}</span>}
            </span>
          </span>
          <span className="k-wide">{brand}</span>
        </>
      ) : brand}
      {tabs.length > 0 && (
        <span className="k-wide">
          <nav className="k-top__nav" aria-label={t("kit.tabs")}>
            {tabs.map((x) => <button key={x.id} type="button" className={x.on ? "is-on" : ""} aria-current={x.on ? "page" : undefined} onClick={x.onClick}>{x.label}</button>)}
          </nav>
        </span>
      )}
      {/* On phones an inner page's Back + title fills the row itself; a spacer there would squeeze the title. */}
      {inner ? <span className="k-wide"><span className="k-grow" /></span> : <span className="k-grow" />}
      {/* The globe: an icon on phones and on the narrower wide bar (760-1023px, P-13); the named pill from 1024px. */}
      <span className="k-top__globe is-icon"><GlobeButton value={lang} onChange={onLang} /></span>
      <span className="k-top__globe is-named"><GlobeButton value={lang} onChange={onLang} showName /></span>
      <span className="k-wide"><AppearanceButton /></span>
      {showBell && <Bell count={unread} onClick={onBell} />}
      {menu.length > 0 && <span className="k-wide"><AvatarMenu name={avatarName} sub={avatarSub} items={menu} /></span>}
    </header>
  );
}

export interface BottomTab { id: string; label: string; icon: IconName; on: boolean; onClick: () => void }

/** Four bottom tabs (phone): outline icon over a label, the current one gold with a soft glow. */
export function BottomTabs({ tabs }: { tabs: BottomTab[] }) {
  const t = useT();
  return (
    <div className="k-narrow">
      <nav className="k-tabs" aria-label={t("kit.tabs")}>
        {tabs.map((x) => (
          <button key={x.id} type="button" className={x.on ? "is-on" : ""} aria-current={x.on ? "page" : undefined} onClick={x.onClick}>
            <Icon name={x.icon} size={26} />
            <span>{x.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/**
 * The step shell for every sign-up step: Back, the rider bar with one dot per step and a "6 / 18"
 * count, and a round speaker on the right. Then an optional picture, the question as the title,
 * the content, and the footer. The footer sits in the page flow after the content (pushed to the
 * bottom when the content is short), so it can never cover a field or an error message.
 */
export function StepShell({ step, total, title, section, art, intro, onBack, onExit, children, footer, wide = false, sticky = false, centred = false, className = "" }: {
  step: number; total: number; title: string; section?: string; art?: ReactNode; intro?: string;
  onBack?: () => void;
  /** The wide website's "Save and exit" link in the bar (P-15). Default: Home. Never in the apps or under 760px. */
  onExit?: () => void;
  children: ReactNode; footer?: ReactNode; wide?: boolean;
  /** Long steps: the footer sticks to the bottom of the screen (still in the flow, so at the end of the page it covers nothing). */
  sticky?: boolean;
  /** Short "moment" states (being checked, verified): the body sits centred in the free space. */
  centred?: boolean;
  className?: string;
}) {
  const t = useT();
  // System Back on a step = this Back (unless the screen or the back table handles it first).
  useSystemBack(onBack ? () => onBack() : null, "step");
  const { app } = usePlatform();
  // the pandit website only (the portal's phone preview of his steps has no Home to go to)
  const exit = onExit ?? (getState().site === "pandit" ? () => go("home") : undefined);
  return (
    <div className={`k-stepshell${wide ? " is-wide" : ""}${sticky ? " is-sticky" : ""}${centred ? " is-centred" : ""}${className ? " " + className : ""}`}>
      <header className="k-stepshell__bar">
        <IconButton icon="back" label={t("kit.back")} onClick={onBack} variant="outline" />
        <RiderBar step={step} total={total} label={title} />
        {exit && !app && <span className="k-wide"><button type="button" className="k-textlink k-stepshell__exit" onClick={exit}>{t("kit.saveExit")}</button></span>}
        <SpeakerButton />
      </header>
      <main className="k-stepshell__body k-enter">
        {art && <div className="k-stepshell__art">{art}</div>}
        {section && <p className="k-section">{section}</p>}
        <h1 className="k-title">{title}</h1>
        {intro && <p className="k-intro">{intro}</p>}
        <div className="k-stepshell__content">{children}</div>
      </main>
      {footer && <footer className="k-stepshell__foot">{footer}</footer>}
    </div>
  );
}

/** The standard step footer: optional "Skip for now" and the gold "Save and continue". */
export function StepFooter({ onNext, onSkip, nextLabel, busy, error }: { onNext: () => void; onSkip?: () => void; nextLabel?: string; busy?: boolean; error?: string }) {
  const t = useT();
  return (
    <>
      {error && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{error}</p>}
      <div className="k-actions">
        {onSkip && <Button variant="secondary" label={t("kit.skip")} onClick={onSkip} />}
        <Button variant="primary" label={busy ? t("kit.saving") : nextLabel ?? t("kit.saveContinue")} labels={[nextLabel ?? t("kit.saveContinue"), t("kit.saving")]} busy={busy} onClick={onNext} />
      </div>
    </>
  );
}
