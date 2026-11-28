// Start package (builder: start). Opening reveal, language list, welcome, sign-in (mobile),
// code entry, optional Google link, consent. Every screen: a picture first, a title of a few
// words, at most one short line, and one gold button for the next step.
// Flow: reveal -> (first open) language -> welcome -> sign-in -> code -> google-link -> consent -> step 1.
// Google first ("Sign in with Google") -> google-link (linked) -> sign-in -> code -> consent.
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import type { ScreenProps } from "../../mock/registry";
import {
  AppearanceButton, Button, GlobeButton, GlowLogo, Icon, IconButton, Input, LanguageList, LogoReveal, OtpBoxes,
  Sheet, SpeakerButton, Turning, useMotionTimer, AppleButton, type IconName,
} from "../../kit";
import { useT } from "../../i18n";
import { go } from "../../mock/router";
import { getState, setState, setScratch, useMock, usePlatform, useReducedMotion } from "../../mock/store";
import { useSystemBack } from "../../mock/back";
import { SmsConsentSheet, QuickTypeBar } from "../../mock/system";
import { SIGNUP_FLOW } from "../../data/flow";
import { travelLogo } from "./travel";
import "./start.css";

// ---------- sample values (no network: nothing is sent anywhere) ----------
const SAMPLE_PHONE = "98765 43210";
const SAMPLE_CODE = "482916";
const WRONG_CODE = "482961";
const SAMPLE_GMAIL = "ramesh.shastri@gmail.com";
// Sign in with Apple, "Hide My Email": Apple gives the app a private relay address, not the real one.
const SAMPLE_APPLE = "r7k2m9qp4d@privaterelay.appleid.com";
const RESEND_SECONDS = 30;
const WAIT_MINUTES = 8;

const digitsOf = (v: string) => v.replace(/\D/g, "");
const groupPhone = (v: string) => { const d = digitsOf(v).slice(0, 10); return d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d; };
const phoneShown = () => `+91 ${groupPhone((getState().scratch["start.phone"] as string) || SAMPLE_PHONE)}`;
/** An optional sign-in (Google, or Apple on iOS) came first; the mobile number follows. */
const googleFirst = () => !!getState().scratch["start.googleFirst"];
const appleFirst = () => googleFirst() && getState().scratch["start.firstVia"] === "apple";
/** The phone's own reduced-motion setting (not settle(): a screenshot of a state must stay that state). */
const prefersReduced = () => { try { return !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; } };

// ---------- local pieces ----------

/** A logo the travelling logo can land in. */
function Slot({ size, pulse = false, sparkles = false }: { size: number; pulse?: boolean; sparkles?: boolean }) {
  return <span className="start-slot" data-logo-slot=""><GlowLogo size={size} pulse={pulse} sparkles={sparkles} /></span>;
}

/** The bar on the sign-in screens: Back (or the logo), the name, and the language globe.
 *  The welcome slides (`welcome`): no small logo (the big one is in the rings), the globe opens the
 *  language list, and the sun or moon sits beside it. */
function StartTop({ onBack, globe = true, welcome = false }: { onBack?: () => void; globe?: boolean; welcome?: boolean }) {
  const t = useT();
  const s = useMock();
  const setLang = (c: string) => setState({ lang: c });
  // system Back (Android key, iOS edge swipe, Escape) does what the on-screen Back does
  useSystemBack(onBack ? () => onBack() : null);
  return (
    <header className={`start-top${welcome ? " is-welcome" : ""}`}>
      {onBack ? <IconButton icon="back" label={t("kit.back")} onClick={onBack} variant="outline" /> : welcome ? null : <GlowLogo size={34} />}
      <span className="start-top__name">{t("kit.brand")}</span>
      <span className="k-grow" />
      {welcome ? (
        <>
          <IconButton icon="globe" label={t("kit.language")} onClick={() => go("language")} />
          <AppearanceButton />
        </>
      ) : globe && (
        <>
          <span className="k-narrow"><GlobeButton value={s.lang} onChange={setLang} /></span>
          <span className="k-wide"><GlobeButton value={s.lang} onChange={setLang} showName /></span>
        </>
      )}
    </header>
  );
}

/** Title with the round speaker beside it (voice always in reach), then at most one short line. */
function Head({ title, line, children }: { title: string; line?: ReactNode; children?: ReactNode }) {
  return (
    <div className="start-head">
      <div className="start-head__row">
        <h1 className="k-title">{title}</h1>
        <SpeakerButton />
      </div>
      {line ? <p className="start-line">{line}</p> : null}
      {children}
    </div>
  );
}

function Page({ top, children, wide = false, className = "" }: { top?: ReactNode; children: ReactNode; wide?: boolean; className?: string }) {
  return (
    <div className={`start-page ${className}`}>
      {top}
      <main className={`start-body start-enter${wide ? " is-wide" : ""}`}>{children}</main>
    </div>
  );
}

/** The letter G in a soft-gold circle (the mock's Google mark; not Google's own logo). */
function GMark({ big = false, on = false }: { big?: boolean; on?: boolean }) {
  return <span className={`start-g${big ? " is-big" : ""}${on ? " is-on" : ""}`} aria-hidden="true">G</span>;
}

/** An email address that may wrap only after the @ (and inside a part only when one is too long). */
function Mail({ address }: { address: string }) {
  const at = address.indexOf("@");
  return at < 0 ? <>{address}</> : <>{address.slice(0, at)}<wbr />{address.slice(at)}</>;
}

/** iOS only: the Apple logo in Apple's own black (white in dark) circle, as Apple's logo-only button. Never gold. */
function AMark({ big = false }: { big?: boolean }) {
  return (
    <span className={`start-a${big ? " is-big" : ""}`} aria-hidden="true">
      <svg width={big ? 30 : 18} height={big ? 30 : 18} viewBox="0 0 24 24" focusable="false">
        <path fill="currentColor" d="M16.37 12.62c-.02-2.3 1.88-3.4 1.97-3.46-1.07-1.57-2.74-1.78-3.33-1.8-1.42-.14-2.77.84-3.49.84-.72 0-1.83-.82-3.01-.8-1.55.02-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.31 1.16-.05 1.6-.75 3-.75s1.79.75 3.01.73c1.25-.02 2.04-1.13 2.8-2.25.88-1.29 1.24-2.54 1.26-2.6-.03-.01-2.42-.93-2.47-3.72zM14.08 5.85c.64-.78 1.07-1.85.95-2.93-.92.04-2.04.61-2.7 1.39-.59.69-1.11 1.79-.97 2.85 1.03.08 2.08-.52 2.72-1.31z" />
      </svg>
    </span>
  );
}

// ---------- reveal ----------

/** Opening reveal: plays on every opening, a tap skips it. First time only, the language list follows.
 *  When it ends, the one logo travels into the next screen. */
export function Reveal({ state }: ScreenProps) {
  const next = () => {
    const first = getState().firstOpen;
    setState({ firstOpen: false });
    travelLogo(".k-reveal .lr__mark", () => go(first ? "language" : "home"));
  };
  // "final" shows the last frame (the hook's settle() does the same for "playing").
  return <LogoReveal key={state} onDone={next} final={state === "final"} />;
}

// ---------- language ----------

/** First time only: the full-screen list, each language in its own script, a speaker on every row.
 *  Choosing applies the language at once (every word on screen changes); one Continue. */
export function Language({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const chosen = state === "chosen";
  return (
    <Page wide className="start-lang">
      <div className="start-hero start-hero--lang"><Slot size={64} /></div>
      <div className="start-head">
        <div className="start-head__row">
          <span className="start-globe" aria-hidden="true"><Icon name="globe" size={26} /></span>
          <h1 className="k-title">{t("start.lang.title")}</h1>
        </div>
        <p className="start-line start-line--icon"><Icon name="speaker" size={20} />{t("start.lang.line")}</p>
      </div>
      <div className={`start-langs${chosen ? " is-chosen" : ""}`}>
        <LanguageList value={s.lang} onChange={(c) => { setState({ lang: c }); setScreen("chosen"); }} />
      </div>
      <div className="start-stick">
        <Button variant="primary" block className={chosen ? "start-glow" : ""} label={t("start.lang.continue")} iconEnd="forward" onClick={() => travelLogo(".start-lang [data-logo-slot]", () => go("welcome"))} />
      </div>
    </Page>
  );
}

// ---------- welcome ----------

const SLIDES = ["slide-1", "slide-2", "slide-3"] as const;

/**
 * Three welcome slides on one screen (the states slide-1..3, so the mock bar can pick each). The
 * turning mandala around the logo is drawn once and never moves (the words have fixed heights);
 * only the title, the line and the button's words change, with a short fade. Three dots (the
 * current one a longer gold pill), one gold button: Next, Next, Get started, where the logo flies
 * on into sign-in. Back in the bar on the second and third.
 */
export function Welcome({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const at = Math.max(0, SLIDES.indexOf(state as (typeof SLIDES)[number]));
  const last = at === SLIDES.length - 1;
  const n = at + 1;
  // drawn once: a change of slide never touches the rings or the logo in them
  const art = useMemo(() => <Turning size="min(236px, 62cqw)"><Slot size={104} sparkles /></Turning>, []);
  const start = () => travelLogo(".start-welcome [data-logo-slot]", () => go("sign-in"));
  return (
    <Page top={<StartTop welcome onBack={at > 0 ? () => setScreen(SLIDES[at - 1]) : undefined} />} className="start-welcome">
      {/* on the reveal's warm radial surface: the block in the middle, the button in the thumb zone */}
      <div className="start-welcome__mid">
        <div className="start-hero start-hero--mandala">{art}</div>
        <div aria-live="polite">
          <div className="start-slide" key={state}>
            <Head title={t(`start.welcome.s${n}.title`)} line={t(`start.welcome.s${n}.line`)} />
          </div>
        </div>
        <div className="start-dots">
          {SLIDES.map((x, i) => (
            <button key={x} type="button" className="start-dot" aria-label={t("start.welcome.dot", { n: i + 1, total: SLIDES.length })}
              aria-current={i === at ? "step" : undefined} onClick={() => setScreen(x)}><i /></button>
          ))}
        </div>
      </div>
      <div className="start-actions start-welcome__go">
        <Button variant="primary" block label={last ? t("start.welcome.cta") : t("start.welcome.next")}
          labels={[t("start.welcome.next"), t("start.welcome.cta")]} iconEnd="forward"
          onClick={() => (last ? start() : setScreen(SLIDES[at + 1]))} />
      </div>
    </Page>
  );
}

// ---------- sign-in ----------

/** Mobile number is the main path; Google is an optional link below. */
export function SignIn({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const reduced = useReducedMotion();
  const { platform } = usePlatform();
  const sample = state === "filled" || state === "sending" ? SAMPLE_PHONE : state === "error" ? "98765 4321" : "";
  const [value, setValue] = useState(sample);
  const [error, setError] = useState(state === "error");
  useEffect(() => { setValue(sample); setError(state === "error"); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps
  const sending = state === "sending";

  const toCode = () => { setScratch("start.phone", digitsOf(value) || digitsOf(SAMPLE_PHONE)); go("code"); };
  // "Sending…" shows briefly, then the code screen. Reduced motion: straight on, no timer.
  useMotionTimer(() => { if (sending) toCode(); }, 1300, [sending]);

  const send = () => {
    if (digitsOf(value).length !== 10) { setError(true); setScreen("error"); return; }
    setScratch("start.phone", digitsOf(value));
    if (reduced) { go("code"); return; }
    setScreen("sending");
  };

  return (
    // no Back: the welcome slides are behind him once he is here (the code screen keeps its way back)
    <Page top={<StartTop />}>
      <div className="start-hero"><Slot size={92} sparkles /></div>
      <Head title={t("start.signin.title")} line={t("start.signin.line")} />
      <form className="start-form" noValidate onSubmit={(e) => { e.preventDefault(); if (!sending) send(); }}>
        <Input label={t("start.signin.mobile")} aria-label={t("start.signin.mobileAria")} prefix="+91" icon="phone"
          inputMode="numeric" autoComplete="tel-national" maxLength={11}
          className="start-phone" value={value} disabled={sending}
          error={error ? t("start.signin.error") : undefined}
          onChange={(e) => { setValue(groupPhone(e.target.value)); if (error) setError(false); }} />
        <Button type="submit" variant="primary" block icon="chat" busy={sending}
          label={sending ? t("start.signin.sending") : t("start.signin.send")}
          labels={[t("start.signin.send"), t("start.signin.sending")]} />
      </form>
      <div className="start-or" aria-hidden="true"><span>{t("start.signin.or")}</span></div>
      <div className="start-alt">
        {/* iOS only (App Store 4.8): Sign in with Apple, directly above Google; both optional, never gold */}
        {platform === "ios" && (
          <AppleButton disabled={sending}
            onClick={() => { setScratch("start.googleFirst", true); setScratch("start.firstVia", "apple"); go("google-link", "linked-apple"); }} />
        )}
        <Button variant="secondary" block art={<GMark />} label={t("start.signin.google")} disabled={sending}
          onClick={() => { setScratch("start.googleFirst", true); setScratch("start.firstVia", "google"); go("google-link", "linked"); }} />
      </div>
    </Page>
  );
}

// ---------- code ----------

const PHONE_MARK = "⁣"; // an invisible separator: where the number goes in the translated line
/** "Sent to +91 98765 43210": the line may wrap between words (long in Malayalam), the number never breaks. */
function SentTo({ text, phone }: { text: string; phone: string }) {
  const [before, after = ""] = text.split(PHONE_MARK);
  return <>{before}<span className="start-nowrap">{phone}</span>{after}</>;
}

/** The resend ring: a gold ring that empties as the seconds pass, with the count inside. */
function Ring({ part, children, size = 56, label }: { part: number; children: ReactNode; size?: number; label?: string }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <span className="start-ring" style={{ width: size, height: size } as CSSProperties} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 50 50" width={size} height={size}>
        <circle className="start-ring__track" cx="25" cy="25" r={r} />
        <circle className="start-ring__fill" cx="25" cy="25" r={r} strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, part)))} />
      </svg>
      <b>{children}</b>
    </span>
  );
}

/**
 * Six boxes, a resend ring, Change number: the same on every platform (P-20). How the code arrives is not:
 *  - website: no timer; the first box carries autocomplete=one-time-code and a quiet line says the phone may offer it;
 *  - Android: a moment after "empty" the system SMS consent sheet opens ("sms-consent"); Allow fills all six at once,
 *    Deny leaves the boxes empty with "Type the code";
 *  - iOS: "empty" shows the QuickType chip above the number pad at once ("quicktype"); a tap fills all six.
 * There is no digit-by-digit fill anywhere.
 */
export function Code({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const reduced = useReducedMotion();
  const { platform } = usePlatform();
  const initial = state === "filled" ? SAMPLE_CODE : state === "error" ? WRONG_CODE : "";
  const [value, setValue] = useState(initial);
  const [note, setNote] = useState<string | null>(null);
  // Android: the person said Deny to the consent sheet (it does not open again until a new code is sent)
  const [denied, setDenied] = useState(false);
  const [left, setLeft] = useState(RESEND_SECONDS);
  useEffect(() => { setValue(initial); setNote(null); }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  // iOS: the code chip is there as soon as the keyboard is (no timer).
  useEffect(() => { if (platform === "ios" && state === "empty") setScreen("quicktype"); }, [platform, state]); // eslint-disable-line react-hooks/exhaustive-deps
  // Android: the SMS arrives after a moment and the system asks. The phone's reduced-motion setting opens it at
  // once (no timer); settle() (screenshots) keeps "empty" as it is.
  const askSms = platform === "android" && state === "empty" && !denied;
  useMotionTimer(() => { if (askSms) setScreen("sms-consent"); }, 1800, [askSms], () => { if (askSms && prefersReduced()) setScreen("sms-consent"); });
  const fillAll = () => { setValue(SAMPLE_CODE); setScreen("filled"); };

  // Resend count-down (one tick a second). Reduced motion holds no timer: resend is ready at once.
  useMotionTimer(() => setLeft((x) => Math.max(0, x - 1)), 1000, [left > 0 ? left : -1]);
  const ready = reduced || left === 0;
  const waiting = state === "wait";
  const resend = () => {
    const sent = ((getState().scratch["start.sends"] as number) || 1) + 1;
    setScratch("start.sends", sent);
    if (sent >= 3) { setScreen("wait"); return; }
    setLeft(RESEND_SECONDS);
    setDenied(false); // a new SMS: Android asks again
    setScreen("empty");
  };

  const verify = () => {
    if (value.length < 6) { setNote(t("start.code.incomplete")); return; }
    if (state === "error" && value === WRONG_CODE) return;
    // A pandit who already has a profile (any Home scenario but "new"), e.g. after Sign out: the code
    // is accepted and the logo flies on into the small logo at the top left of Home. A new pandit
    // goes on through the optional Google step and consent to step 1 (no logo there to land in).
    const st = getState();
    if (st.application !== "draft" || st.flowIndex > 0) { travelLogo(".start-page [data-logo-slot]", () => go("home")); return; }
    go(googleFirst() ? "consent" : "google-link");
  };

  const filled = state !== "error" && (state === "filled" || value.length === 6);
  const errorText = state === "error" && value === WRONG_CODE ? t("start.code.error") : note ?? undefined;
  const keyboard = state === "quicktype";
  // the one quiet line under the boxes
  const hint = filled || state === "error" || waiting || errorText ? null
    : platform === "website" ? t("start.code.offer")
    : platform === "ios" ? t("start.code.tapAbove")
    : denied ? t("start.code.type") : null;

  return (
    <Page top={<StartTop onBack={() => go("sign-in")} />} className={keyboard ? "start-kbd" : ""}>
      <div className="start-hero"><Slot size={92} sparkles pulse={state === "filled"} /></div>
      <Head title={t("start.code.title")} line={<SentTo text={t("start.code.sentTo", { phone: PHONE_MARK })} phone={phoneShown()} />} />
      <form className="start-form" noValidate onSubmit={(e) => { e.preventDefault(); verify(); }}>
        <div className={`start-otp${filled ? " is-filled" : ""}`}>
          <OtpBoxes label={t("start.code.label")} value={value} error={errorText}
            onChange={(v) => { setNote(null); setValue(v); if (state === "error") setScreen("empty"); }} />
        </div>
        <p className="start-reading" aria-live="polite">
          {filled
            ? <><span className="start-reading__tick"><Icon name="check" size={18} /></span>{t("start.code.filled")}</>
            : hint}
        </p>
        <Button type="submit" variant="primary" block icon="check" label={t("start.code.verify")} className={filled && state !== "error" ? "start-glow" : ""} />
      </form>

      <div className="start-coderow">
        {waiting ? (
          <div className="start-wait" role="img" aria-label={t("start.code.waitAria", { m: WAIT_MINUTES })}>
            <Ring part={WAIT_MINUTES / 10}><span className="start-ring__min">{WAIT_MINUTES}</span></Ring>
            <span className="start-wait__sms" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i}><Icon name="chat" size={18} /></i>)}</span>
            <span className="start-wait__text">{t("start.code.waitTitle", { m: WAIT_MINUTES })}</span>
          </div>
        ) : ready ? (
          <Button variant="small" icon="refresh" label={t("start.code.resend")} onClick={resend} />
        ) : (
          <span className="start-resend" role="timer" aria-label={t("start.code.resendIn", { s: left })}>
            <Ring part={left / RESEND_SECONDS} size={48}>{left}</Ring>
            <span className="start-resend__label" aria-hidden="true">{t("start.code.resend")}</span>
          </span>
        )}
        <Button variant="link" icon="edit" label={t("start.code.change")} onClick={() => go("sign-in")} />
      </div>

      {platform === "android" && state === "sms-consent" && (
        <SmsConsentSheet code={SAMPLE_CODE} onAllow={fillAll} onDeny={() => { setDenied(true); setScreen("empty"); }} />
      )}
      {platform === "ios" && keyboard && <QuickTypeBar code={SAMPLE_CODE} onPick={fillAll} />}
    </Page>
  );
}

// ---------- Google (optional; Apple too on iOS) ----------

/**
 * Optional: link Google (and on iOS, Apple) for a one-tap sign-in next time. Never required; Continue works
 * either way. "linked-apple" (iOS only) shows the Apple ID Apple shares: a private relay address.
 * scratch.appleLinked carries that address to Account ("You sign in with").
 */
export function GoogleLink({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const { platform } = usePlatform();
  const ios = platform === "ios";
  const s = useMock();
  // what is linked: this state, plus the other one if it was linked a moment ago (both can be)
  const google = state === "linked" || (state === "linked-apple" && !!s.scratch["start.googleLinked"]);
  const apple = ios && (state === "linked-apple" || (state === "linked" && !!s.scratch.appleLinked));
  useEffect(() => {
    if (state === "linked") setScratch("start.googleLinked", true);
    if (state === "linked-apple") setScratch("appleLinked", SAMPLE_APPLE);
  }, [state]);
  const first = googleFirst();
  const viaApple = first && appleFirst();
  const linked = google || apple;
  const next = () => {
    if (first && !getState().scratch["start.phone"]) { go("sign-in"); return; }
    go("consent");
  };
  const back = () => { if (first) { setScratch("start.googleFirst", false); go("sign-in"); } else go("code"); };
  const phoneDone = !first || !!getState().scratch["start.phone"];
  const showApple = apple && (state === "linked-apple" || !google);
  const title = first && linked
    ? t(viaApple ? "start.google.appleFirstTitle" : "start.google.firstTitle")
    : t(ios ? "start.google.titleIos" : "start.google.title");
  return (
    <Page top={<StartTop onBack={back} />}>
      <div className="start-hero">
        <div className="start-pair" role="img" aria-label={t(ios ? "start.google.picAriaIos" : "start.google.picAria")}>
          <span className={`start-pair__end${phoneDone ? " is-on" : ""}`}><Icon name="phone" size={30} />{phoneDone && <i className="start-tick"><Icon name="check" size={16} /></i>}</span>
          <span className={`start-pair__link${linked ? " is-on" : ""}`}><Icon name="link" size={22} /></span>
          {showApple
            ? <span className="start-pair__end is-apple"><AMark big /><i className="start-tick"><Icon name="check" size={16} /></i></span>
            : <span className={`start-pair__end${google ? " is-on" : ""}`}><GMark big on={google} />{google && <i className="start-tick"><Icon name="check" size={16} /></i>}</span>}
        </div>
      </div>
      <Head title={title} line={first && linked ? t("start.google.firstLine") : t("start.google.line")} />
      <div className="start-form">
        {ios && (apple ? (
          <div className="start-linked">
            <AMark />
            <span className="start-linked__mail"><Mail address={SAMPLE_APPLE} /></span>
            <span className="start-linked__tick" role="img" aria-label={t("start.google.appleLinked")}><Icon name="check" size={20} /></span>
          </div>
        ) : (
          <AppleButton kind="continue" onClick={() => setScreen("linked-apple")} />
        ))}
        {google ? (
          <div className="start-linked">
            <GMark on />
            <span className="start-linked__mail"><Mail address={SAMPLE_GMAIL} /></span>
            <span className="start-linked__tick" role="img" aria-label={t("start.google.linked")}><Icon name="check" size={20} /></span>
          </div>
        ) : (
          <Button variant="wide" art={<GMark />} label={t("start.google.link")} onClick={() => setScreen("linked")} />
        )}
        <Button variant="primary" block iconEnd="forward" label={t("start.google.continue")} onClick={next} />
      </div>
    </Page>
  );
}

// ---------- consent ----------

const POINTS: { icon: IconName; key: string }[] = [
  { icon: "shield", key: "start.consent.p1" },
  { icon: "video", key: "start.consent.p2" },
  { icon: "idcard", key: "start.consent.p3" },
];

/** Mostly pictures: three short points with icons and one "I agree". The full text sits behind a link. */
export function Consent({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const agreed = state === "agreed";
  const first = SIGNUP_FLOW[0].screen;
  // After "Agreed" shows for a moment, step 1 opens. Reduced motion: straight on, no timer.
  useMotionTimer(() => { if (agreed) go(first); }, 1100, [agreed]);
  const agree = () => { if (reduced) { go(first); return; } setScreen("agreed"); };
  const back = () => go(googleFirst() ? "code" : "google-link");
  return (
    <Page top={<StartTop onBack={back} />}>
      <div className="start-hero"><Slot size={72} /></div>
      <Head title={t("start.consent.title")} />
      <ul className={`start-points${agreed ? " is-agreed" : ""}`}>
        {POINTS.map((p, i) => (
          <li key={p.key} style={{ "--i": i } as CSSProperties}>
            <span className="start-points__pic"><Icon name={p.icon} size={30} />{agreed && <i className="start-tick"><Icon name="check" size={16} /></i>}</span>
            <span className="start-points__text">{t(p.key)}</span>
          </li>
        ))}
      </ul>
      <div className="start-form start-stick start-consent__foot">
        <Button variant="primary" block icon="check" className={agreed ? "start-glow" : ""}
          label={agreed ? t("start.consent.agreed") : t("start.consent.agree")}
          labels={[t("start.consent.agree"), t("start.consent.agreed")]} onClick={agreed ? () => go(first) : agree} />
        <Button variant="link" icon="doc" label={t("start.consent.full")} onClick={() => setOpen(true)} className="start-center" />
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("start.consent.sheetTitle")}>
        <div className="start-terms">
          {POINTS.map((p, i) => (
            <p key={p.key}><span className="start-terms__pic"><Icon name={p.icon} size={22} /></span><span>{t(`start.consent.sheet${i + 1}`)}</span></p>
          ))}
          <p className="start-terms__note">{t("start.consent.sheetNote")}</p>
        </div>
      </Sheet>
    </Page>
  );
}
