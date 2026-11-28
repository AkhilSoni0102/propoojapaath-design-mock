// Bare screens: the assisted-access approval and the three system screens. Each is one picture,
// one title, at most one short line, and one obvious button. On 760px+ the picture sits beside the task.
import { useState, type ReactNode } from "react";
import type { ScreenProps } from "../../mock/registry";
import { Avatar, Button, Icon, type IconName } from "../../kit";
import { HintArt } from "../../art";
import { useT } from "../../i18n";
import { go } from "../../mock/router";
import { usePlatform } from "../../mock/store";
import { exitApp, useSystemBack } from "../../mock/back";
import { showMockToast } from "../../mock/mocktoast";
import { ArtRing, BareTop } from "./shared";
import "./app.css";

function BarePage({ art, title, line, children, extra }: { art: ReactNode; title: string; line?: ReactNode; children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="app-bare">
      <BareTop />
      <main className="app-bare__main k-enter">
        <div className="app-bare__art">{art}</div>
        <div className="app-bare__task">
          <h1 className="k-title">{title}</h1>
          {line && <p className="k-intro">{line}</p>}
          {extra}
          <div className="app-bare__btns">{children}</div>
        </div>
      </main>
    </div>
  );
}

const IconArt = ({ icon }: { icon: IconName }) => <ArtRing size={168}><Icon name={icon} size={80} /></ArtRing>;

export function Assisted({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const meera = (
    <span className="app-helper">
      <ArtRing size={168}><Avatar name="Meera" size={112} /></ArtRing>
      <span className="app-helper__badge"><Icon name="headset" size={26} /></span>
    </span>
  );
  if (state === "allowed") {
    return (
      <BarePage art={meera} title={t("app.assist.allowed")}
        extra={<p className="app-clockchip"><Icon name="clock" size={20} />{t("app.assist.left")}</p>}>
        <Button variant="primary" block iconEnd="forward" label={t("app.assist.home")} onClick={() => go("home")} />
        <Button variant="secondary" block icon="close" label={t("app.assist.end")} onClick={() => setScreen("ended")} />
      </BarePage>
    );
  }
  if (state === "ended") {
    return (
      <BarePage art={<IconArt icon="check" />} title={t("app.assist.ended")} line={t("app.assist.endedLine")}>
        <Button variant="primary" block iconEnd="forward" label={t("app.assist.home")} onClick={() => go("home")} />
      </BarePage>
    );
  }
  return (
    <BarePage art={meera} title={t("app.assist.title")} line={t("app.assist.line")}
      extra={<p className="app-safe"><Icon name="shield" size={22} />{t("app.assist.never")}</p>}>
      <Button variant="primary" block icon="check" label={t("app.assist.allow")} onClick={() => setScreen("allowed")} />
      <Button variant="secondary" block icon="close" label={t("app.assist.deny")} onClick={() => go("home")} />
    </BarePage>
  );
}

// Apps only (registry platforms: android, ios): an app is updated only through its store.
// The button is a mock-only toast; system Back closes the app (there is no way back into the old version).
export function UpdateApp(_: ScreenProps) {
  const t = useT();
  const { platform } = usePlatform();
  const ios = platform === "ios";
  useSystemBack(() => { exitApp(); });
  return (
    <BarePage art={<IconArt icon="download" />} title={t("app.sys.update")} line={t(ios ? "app.sys.updateLineIos" : "app.sys.updateLineAndroid")}>
      <Button variant="primary" block icon="download" label={t(ios ? "app.sys.updateBtnIos" : "app.sys.updateBtnAndroid")}
        onClick={() => showMockToast(ios ? "Opens the App Store" : "Opens Google Play")} />
    </BarePage>
  );
}

export function Offline(_: ScreenProps) {
  const t = useT();
  return (
    <BarePage art={<ArtRing size={168}><HintArt kind="offline" size={120} /></ArtRing>} title={t("app.sys.offline")} line={t("app.sys.offlineLine")}>
      <Button variant="primary" block icon="refresh" label={t("app.sys.retry")} onClick={() => go("home")} />
    </BarePage>
  );
}

// Website only (registry platforms: website): the site was opened inside another app's browser.
// "default" = Android (the page can hand itself to Chrome). "iphone" = an in-app browser on iPhone, which
// cannot hand a page to Safari: a picture of the menu or share button, then "Open in Safari", and Copy link.
export function OpenBrowser({ state }: ScreenProps) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  if (state === "iphone") {
    const copy = () => {
      try { navigator.clipboard?.writeText("https://propoojapaath.com/pandit").catch(() => undefined); } catch { /* not allowed here: carry on */ }
      setCopied(true);
    };
    const steps: { icon: IconName; key: string }[] = [{ icon: "share", key: "app.sys.safariStep1" }, { icon: "browser", key: "app.sys.safariStep2" }];
    return (
      <BarePage art={<IconArt icon="browser" />} title={t("app.sys.browserSafari")} line={t("app.sys.browserLine")}
        extra={
          <ol className="app-howto">
            {steps.map((x, i) => (
              <li key={x.key}>
                <span className="app-howto__pic"><Icon name={x.icon} size={26} /><b>{i + 1}</b></span>
                <span>{t(x.key)}</span>
              </li>
            ))}
          </ol>
        }>
        <Button variant="secondary" block icon={copied ? "check" : "link"} label={t(copied ? "app.sys.linkCopied" : "app.sys.copyLink")}
          labels={[t("app.sys.copyLink"), t("app.sys.linkCopied")]} onClick={copy} />
      </BarePage>
    );
  }
  return (
    <BarePage art={<IconArt icon="browser" />} title={t("app.sys.browser")} line={t("app.sys.browserLine")}>
      <Button variant="primary" block icon="browser" label={t("app.sys.openChrome")} onClick={() => undefined} />
    </BarePage>
  );
}
