// System stand-ins (P-12): the few pieces of operating-system UI the pandit apps meet, drawn as
// NEUTRAL mock surfaces (the --mock-* tokens, never the brand look) with a small "System" tag, so the
// owner never signs off a branded system dialog. They portal into the overlay layer (the device
// frame's .pf-overlay in the apps). Mock-only: the real apps get these from Android and iOS.
//
//   <SystemDialog title body buttons />      Android Material dialog / iOS alert (follows the platform)
//   <NotificationPrompt onAllow onDeny />    the notification permission prompt (Android 13+ / iOS)
//   <PermissionPrompt kind="mic" ... />      the microphone or camera permission prompt
//   <SmsConsentSheet onAllow onDeny />       Android SMS User Consent ("read the message below?")
//   <QuickTypeBar code onPick />             iOS: "From Messages 482916" above the number pad
//   <ShareSheet url onClose />               the system share sheet
//   <InAppBrowserBar domain onClose />       Custom Tab (Android) / Safari view (iOS) header, in the page flow
//   <MockToast />                            the mock-only toast (rendered once by the device frame)
//
// Words: English, plus Hindi where the real system would follow the phone's language.
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePlatform, useReducedMotion, getState } from "./store";
import { useMockToast, clearMockToast } from "./mocktoast";
import { useSystemBack } from "./back";
import { useOverlayRoot } from "../kit/overlay";
import { Icon, type IconName } from "../kit/icons";
import { asset } from "../kit/motion";
import { registerStrings, useT } from "../i18n";
import "./system.css";

registerStrings("system", {
  en: {
    "system.tag": "System",
    "system.allow": "Allow",
    "system.dontAllowA": "Don't allow",
    "system.dontAllowI": "Don't Allow",
    "system.deny": "Deny",
    "system.whileUsing": "While using the app",
    "system.onlyOnce": "Only this time",
    "system.notify.android": "Allow ProPoojaPaath to send you notifications?",
    "system.notify.ios": "“ProPoojaPaath” Would Like to Send You Notifications",
    "system.notify.iosBody": "Notifications may include alerts, sounds and icon badges. These can be configured in Settings.",
    "system.mic.android": "Allow ProPoojaPaath to record audio?",
    "system.mic.ios": "“ProPoojaPaath” Would Like to Access the Microphone",
    "system.mic.iosBody": "Your recitation is recorded so that it can be checked.",
    "system.camera.android": "Allow ProPoojaPaath to take pictures and record video?",
    "system.camera.ios": "“ProPoojaPaath” Would Like to Access the Camera",
    "system.camera.iosBody": "Your photo and your recitation video are taken with the camera.",
    "system.sms.title": "Allow ProPoojaPaath to read the message below and enter the code?",
    "system.sms.from": "From VM-PPPOTP",
    "system.sms.text": "{code} is your ProPoojaPaath sign-in code. It is valid for 10 minutes. Do not share it with anyone.\n\n@propoojapaath.com #{code}",
    "system.quicktype.from": "From Messages",
    "system.share.title": "Share",
    "system.share.whatsapp": "WhatsApp",
    "system.share.messages": "Messages",
    "system.share.gmail": "Gmail",
    "system.share.mail": "Mail",
    "system.share.copy": "Copy",
    "system.close": "Close",
    "system.done": "Done",
    "system.secure": "Secure connection",
  },
  hi: {
    "system.tag": "System",
    "system.allow": "अनुमति दें",
    "system.dontAllowA": "अनुमति न दें",
    "system.dontAllowI": "अनुमति न दें",
    "system.deny": "अस्वीकार करें",
    "system.whileUsing": "ऐप इस्तेमाल करते समय",
    "system.onlyOnce": "सिर्फ़ इस बार",
    "system.notify.android": "ProPoojaPaath को आपको सूचनाएँ भेजने की अनुमति दें?",
    "system.notify.ios": "“ProPoojaPaath” आपको सूचनाएँ भेजना चाहता है",
    "system.notify.iosBody": "सूचनाओं में अलर्ट, आवाज़ें और आइकन बैज हो सकते हैं। इन्हें सेटिंग में बदला जा सकता है।",
    "system.mic.android": "ProPoojaPaath को ऑडियो रिकॉर्ड करने की अनुमति दें?",
    "system.mic.ios": "“ProPoojaPaath” माइक्रोफ़ोन इस्तेमाल करना चाहता है",
    "system.mic.iosBody": "आपका पाठ रिकॉर्ड होता है ताकि उसकी जाँच हो सके।",
    "system.camera.android": "ProPoojaPaath को फ़ोटो लेने और वीडियो रिकॉर्ड करने की अनुमति दें?",
    "system.camera.ios": "“ProPoojaPaath” कैमरा इस्तेमाल करना चाहता है",
    "system.camera.iosBody": "आपकी फ़ोटो और आपके पाठ का वीडियो कैमरे से लिया जाता है।",
    "system.sms.title": "ProPoojaPaath को नीचे दिया गया संदेश पढ़कर कोड भरने की अनुमति दें?",
    "system.sms.from": "VM-PPPOTP से",
    "system.quicktype.from": "संदेश से",
    "system.share.title": "शेयर करें",
    "system.share.messages": "संदेश",
    "system.share.mail": "मेल",
    "system.share.copy": "कॉपी करें",
    "system.close": "बंद करें",
    "system.done": "हो गया",
    "system.secure": "सुरक्षित कनेक्शन",
  },
});

/** The small "System" tag in the corner of every stand-in. */
export function SystemTag() {
  const t = useT();
  return <span className="sys-tag" aria-hidden="true">{t("system.tag")}</span>;
}

/** Draws into the overlay layer (nothing for the one render while the frame mounts). */
function Layer({ children }: { children: ReactNode }) {
  const root = useOverlayRoot();
  return root ? createPortal(children, root) : null;
}

// ---------------------------------------------------------------- dialog
export interface SystemButton { label: string; onClick: () => void }

/**
 * A system dialog over a scrim. Android: a Material dialog (title, optional body, up to three text
 * buttons; three are stacked, as the permission prompts do). iOS: an alert (bold centred title,
 * message, two buttons side by side; three are stacked). The website gets the Android look.
 * System Back (Android) closes it with `onBack` (default: the last button, the "no" choice).
 */
export function SystemDialog({ title, body, buttons, icon, onBack }: { title: string; body?: string; buttons: SystemButton[]; icon?: IconName; onBack?: () => void }) {
  const { platform } = usePlatform();
  const ios = platform === "ios";
  const no = onBack ?? (ios ? buttons[0]?.onClick : buttons[buttons.length - 1]?.onClick);
  useSystemBack(no ? () => no() : null, "sheet");
  const stacked = buttons.length > 2;
  return (
    <Layer>
      <div className="sys-modal" role="presentation">
        <div className="sys-scrim" />
        <div className={`sys-dialog ${ios ? "is-ios" : "is-android"}${stacked ? " is-stacked" : ""}`} role="alertdialog" aria-modal="true" aria-label={title}>
          <SystemTag />
          {!ios && icon && <span className="sys-dialog__icon"><Icon name={icon} size={26} /></span>}
          <h2 className="sys-dialog__title">{title}</h2>
          {body && <p className="sys-dialog__body">{body}</p>}
          <div className="sys-dialog__buttons">
            {buttons.map((b) => <button key={b.label} type="button" className="sys-dialog__btn" onClick={b.onClick}>{b.label}</button>)}
          </div>
        </div>
      </div>
    </Layer>
  );
}

/** The notification permission prompt. Android 13+: Allow / Don't allow (stacked). iOS: Don't Allow | Allow. */
export function NotificationPrompt({ onAllow, onDeny }: { onAllow: () => void; onDeny: () => void }) {
  const t = useT();
  const { platform } = usePlatform();
  return platform === "ios"
    ? <SystemDialog title={t("system.notify.ios")} body={t("system.notify.iosBody")} buttons={[{ label: t("system.dontAllowI"), onClick: onDeny }, { label: t("system.allow"), onClick: onAllow }]} />
    : <SystemDialog icon="bell" title={t("system.notify.android")} buttons={[{ label: t("system.allow"), onClick: onAllow }, { label: t("system.dontAllowA"), onClick: onDeny }]} onBack={onDeny} />;
}

/** The microphone or camera permission prompt. Android: While using the app / Only this time / Don't allow.
 *  iOS: the app's purpose line, then Don't Allow | Allow. `onOnce` defaults to `onAllow`. */
export function PermissionPrompt({ kind, onAllow, onDeny, onOnce }: { kind: "mic" | "camera"; onAllow: () => void; onDeny: () => void; onOnce?: () => void }) {
  const t = useT();
  const { platform } = usePlatform();
  return platform === "ios"
    ? <SystemDialog title={t(`system.${kind}.ios`)} body={t(`system.${kind}.iosBody`)} buttons={[{ label: t("system.dontAllowI"), onClick: onDeny }, { label: t("system.allow"), onClick: onAllow }]} />
    : <SystemDialog icon={kind === "mic" ? "mic" : "camera"} title={t(`system.${kind}.android`)} onBack={onDeny}
        buttons={[{ label: t("system.whileUsing"), onClick: onAllow }, { label: t("system.onlyOnce"), onClick: onOnce ?? onAllow }, { label: t("system.dontAllowA"), onClick: onDeny }]} />;
}

// ---------------------------------------------------------------- Android SMS User Consent
/** Android's SMS User Consent sheet: the question, the message itself, Deny / Allow. System Back = Deny. */
export function SmsConsentSheet({ code = "482916", onAllow, onDeny }: { code?: string; onAllow: () => void; onDeny: () => void }) {
  const t = useT();
  useSystemBack(() => onDeny(), "sheet");
  return (
    <Layer>
      <div className="sys-modal is-bottom" role="presentation">
        <div className="sys-scrim" onClick={onDeny} />
        <div className="sys-sheet" role="dialog" aria-modal="true" aria-label={t("system.sms.title")}>
          <SystemTag />
          <span className="sys-sheet__grip" aria-hidden="true" />
          <h2 className="sys-sheet__title">{t("system.sms.title")}</h2>
          <div className="sys-sms">
            <small>{t("system.sms.from")}</small>
            <p>{tSms(code)}</p>
          </div>
          <div className="sys-sheet__buttons">
            <button type="button" className="sys-textbtn" onClick={onDeny}>{t("system.deny")}</button>
            <button type="button" className="sys-textbtn is-strong" onClick={onAllow}>{t("system.allow")}</button>
          </div>
        </div>
      </div>
    </Layer>
  );
}
// The SMS itself is the registered DLT template (PPP_OTP): always English, whatever the phone's language.
const tSms = (code: string) => `${code} is your ProPoojaPaath sign-in code. It is valid for 10 minutes. Do not share it with anyone.\n\n@propoojapaath.com #${code}`;

// ---------------------------------------------------------------- iOS QuickType
/**
 * iOS Security Code AutoFill: a strip with "From Messages 482916" above a plain number pad, docked at
 * the bottom of the screen. While it shows, :root carries --pf-keyboard (its full height), so a
 * screen can keep its own button in view: padding-bottom: var(--pf-keyboard, 0px).
 */
export function QuickTypeBar({ code = "482916", onPick }: { code?: string; onPick: () => void }) {
  const t = useT();
  // measured when the strip is laid out (a ref callback: the overlay may appear one render later)
  const measure = (el: HTMLDivElement | null) => {
    if (el) document.documentElement.style.setProperty("--pf-keyboard", `${Math.round(el.getBoundingClientRect().height)}px`);
  };
  useEffect(() => () => { document.documentElement.style.removeProperty("--pf-keyboard"); }, []);
  return (
    <Layer>
      <div className="sys-kbd" ref={measure}>
        <SystemTag />
        <div className="sys-kbd__strip">
          <button type="button" className="sys-kbd__chip" onClick={onPick}>
            <small>{t("system.quicktype.from")}</small>
            <strong>{code}</strong>
          </button>
        </div>
        <div className="sys-kbd__pad" aria-hidden="true">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k, i) => <span key={i} className={k ? "" : "is-blank"}>{k}</span>)}
        </div>
      </div>
    </Layer>
  );
}

// ---------------------------------------------------------------- share sheet
/**
 * The system share sheet: the link (the lotus, the page name, the address), then round targets for
 * WhatsApp, Messages, Gmail (Android) or Mail (iOS) and Copy, and a close control. Every choice and
 * system Back call onClose(choice). Copy writes the address to the clipboard (rejection caught).
 */
export function ShareSheet({ url, title = "ProPoojaPaath", onClose }: { url: string; title?: string; onClose: (choice: "whatsapp" | "messages" | "mail" | "copy" | "close") => void }) {
  const t = useT();
  const { platform } = usePlatform();
  useSystemBack(() => onClose("close"), "sheet");
  const targets: { id: "whatsapp" | "messages" | "mail" | "copy"; label: string; icon: IconName }[] = [
    { id: "whatsapp", label: t("system.share.whatsapp"), icon: "chat" },
    { id: "messages", label: t("system.share.messages"), icon: "phone" },
    { id: "mail", label: t(platform === "ios" ? "system.share.mail" : "system.share.gmail"), icon: "mail" },
    { id: "copy", label: t("system.share.copy"), icon: "link" },
  ];
  const pick = (id: (typeof targets)[number]["id"]) => {
    if (id === "copy") {
      try { navigator.clipboard?.writeText(url).catch(() => undefined); } catch { /* not allowed here: the mock carries on */ }
    }
    onClose(id);
  };
  return (
    <Layer>
      <div className="sys-modal is-bottom" role="presentation">
        <div className="sys-scrim" onClick={() => onClose("close")} />
        <div className={`sys-sheet is-share${platform === "ios" ? " is-ios" : ""}`} role="dialog" aria-modal="true" aria-label={t("system.share.title")}>
          <SystemTag />
          <span className="sys-sheet__grip" aria-hidden="true" />
          <div className="sys-share__link">
            <span className="sys-share__logo"><img src={asset("logo.png")} alt="" /></span>
            <span className="sys-share__text"><strong>{title}</strong><small>{urlParts(url).map((p, i) => <span key={i} className="sys-share__seg">{p}</span>)}</small></span>
            <button type="button" className="sys-roundbtn" aria-label={t("system.close")} onClick={() => onClose("close")}><Icon name="close" size={22} /></button>
          </div>
          <div className="sys-share__targets">
            {targets.map((x) => (
              <button key={x.id} type="button" className="sys-share__target" onClick={() => pick(x.id)}>
                <span className="sys-share__circle"><Icon name={x.icon} size={26} /></span>
                <span>{x.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Layer>
  );
}

/** The link's pieces, each ending in its "/": the address breaks only after a slash, never mid-word. */
function urlParts(url: string): string[] {
  return url.replace(/^https?:\/\//, "").split(/(?<=\/)/);
}

// ---------------------------------------------------------------- in-app browser header
/**
 * The header of an in-app browser, drawn in the page flow at the top of the page it opens.
 * Android Custom Tab: X, the lock and the domain. iOS Safari view: Done, the lock and the domain.
 * It starts below the status bar (padding var(--safe-top)), so put it first on the screen. X, Done and
 * system Back call onClose.
 */
export function InAppBrowserBar({ domain, onClose }: { domain: string; onClose: () => void }) {
  const t = useT();
  const { platform } = usePlatform();
  useSystemBack(() => onClose(), "screen");
  const ios = platform === "ios";
  return (
    <div className={`sys-browser${ios ? " is-ios" : ""}`}>
      <SystemTag />
      {ios
        ? <button type="button" className="sys-textbtn is-strong" onClick={onClose}>{t("system.done")}</button>
        : <button type="button" className="sys-roundbtn" aria-label={t("system.close")} onClick={onClose}><Icon name="close" size={24} /></button>}
      <span className="sys-browser__addr" title={t("system.secure")}>
        <Icon name="lock" size={18} />
        <span>{domain}</span>
      </span>
    </div>
  );
}

// ---------------------------------------------------------------- the mock-only toast
/** "Not on this platform", "App closed (system back)": mock chrome, neutral, tagged "Mock".
 *  A tap dismisses it; it goes after 3 s, but holds no timer under reduced motion or settle(). */
export function MockToast() {
  const { message, seq } = useMockToast();
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!message || reduced) return;
    const id = window.setTimeout(clearMockToast, 3000);
    return () => window.clearTimeout(id);
  }, [message, seq, reduced]);
  if (!message || getState().site !== "pandit") return null;
  // into <body>, above everything (also the mock bar): it is a note about the mock, not part of the screen
  return createPortal(
    <button type="button" className="mock-toast" role="status" onClick={clearMockToast}>
      <span className="sys-tag is-inline" aria-hidden="true">Mock</span>
      <span>{message}</span>
    </button>,
    document.body,
  );
}
