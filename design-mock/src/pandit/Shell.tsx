// The pandit site shell (foundation). Phone under 760px: top bar + four bottom tabs on tab screens,
// Back + title on inner screens. 760px+: the mock's one top bar with the four tabs as pill links.
// Step and bare screens draw everything themselves.
import { useMock, setState, getState } from "../mock/store";
import { go, screenById, currentState } from "../mock/router";
import { MockBar } from "../mock/MockBar";
import { DeviceFrame } from "../mock/DeviceFrame";
import { useSystemBack, setBackTable, type BackRule } from "../mock/back";
import { TopBar, BottomTabs, type BottomTab } from "../kit";
import { useT, pick } from "../i18n";
import { RAMESH } from "../data/pandits";
import type { TabId } from "../mock/registry";

const TABS: { id: TabId; screen: string; icon: BottomTab["icon"]; key: string }[] = [
  { id: "home", screen: "home", icon: "home", key: "kit.tab.home" },
  { id: "pujas", screen: "my-pujas", icon: "lotus", key: "kit.tab.pujas" },
  { id: "availability", screen: "availability", icon: "calendar", key: "kit.tab.availability" },
  { id: "profile", screen: "profile", icon: "user", key: "kit.tab.profile" },
];

/**
 * System Back, per screen, where it differs from the layout default (P-07; SCREENS.md "Platforms").
 * Asked after a screen's own useSystemBack handler and before StepShell's Back. "exit" closes the app.
 */
const BACK_TABLE: Record<string, BackRule> = {
  // step 1 right after consent: never back into sign-in (from Profile's Edit it returns to Profile)
  "name-photo": () => (getState().scratch.editing ? false : "exit"),
  code: () => go("sign-in"),
  // the assisted-access question: the same as "Do not allow"
  assisted: (st) => (st === "ask" ? go("home") : "exit"),
  // a forced update: there is no way back into the old app
  "update-app": () => "exit",
};
setBackTable(BACK_TABLE, currentState);

export function PanditShell() {
  const s = useMock();
  const t = useT();
  const def = screenById(s.screen);
  // The layout default for system Back: inner -> its tab; a tab other than Home -> Home;
  // Home and bare screens -> exit (the fall-through). Step screens: StepShell registers its own Back.
  const backTab = TABS.find((x) => x.id === def?.tab)?.screen ?? "home";
  useSystemBack(
    def?.layout === "inner" ? () => go(backTab)
      : def?.layout === "tab" && def.id !== "home" ? () => go("home")
      : null,
    "layout",
  );
  if (!def) return null;
  const state = currentState();
  const Screen = def.component;
  const setScreen = (x: string) => go(def.id, x);
  const page = <Screen key={def.id} state={state} setState={setScreen} />;
  const framed = def.layout === "tab" || def.layout === "inner";
  const tabScreen = TABS.find((x) => x.id === def.tab)?.screen ?? "home";
  const ownTitle = def.hasTitle ?? false;
  return (
    <>
      <MockBar site="pandit" />
      <DeviceFrame>
      <div className={`k-app${def.layout === "tab" ? " has-tabs" : ""}`} lang={s.lang} data-screen={def.id}>
        {framed && (
          <TopBar
            title={def.layout === "inner" && def.titleKey ? t(def.titleKey) : undefined}
            titleIsHeading={!ownTitle}
            onBack={def.layout === "inner" ? () => go(tabScreen) : undefined}
            onHome={() => go("home")}
            // the wide bar's pills: three of the tabs, then Help and contact (Profile is in his menu)
            tabs={[
              ...TABS.filter((x) => x.id !== "profile").map((x) => ({ id: x.id, label: t(x.key), on: def.tab === x.id && def.layout === "tab", onClick: () => go(x.screen) })),
              { id: "help", label: t("kit.menuHelp"), on: def.id === "help", onClick: () => go("help") },
            ]}
            lang={s.lang}
            onLang={(c) => setState({ lang: c })}
            unread={s.unread}
            onBell={() => go("updates")}
            showBell={def.id !== "updates"}
            avatarName={pick(RAMESH.name)}
            avatarSub={`+91 ${RAMESH.phoneMasked}`}
            menu={[
              { label: t("kit.myProfile"), icon: "user", onClick: () => go("profile") },
              { label: t("kit.menuAvailability"), icon: "calendar", onClick: () => go("availability") },
              { label: t("kit.menuVerify"), icon: "mic", onClick: () => go("recite") },
              { label: t("kit.menuSettings"), icon: "edit", onClick: () => go("account"), line: true },
              { label: t("kit.menuHelp"), icon: "help", onClick: () => go("help") },
              { label: t("kit.menuRefer"), icon: "users", onClick: () => go("refer") },
              { label: t("kit.menuPrivacy"), icon: "shield", onClick: () => go("help") },
              { label: t("kit.signOut"), icon: "out", onClick: () => go("sign-in"), line: true },
            ]}
          />
        )}
        {def.layout === "inner" ? (
          <main className="k-main has-innerhead">
            {/* wide website (P-14): the bar stays; a small Back link and the page title sit above the page.
                Phones and the apps show Back and the title in the top bar instead. */}
            <span className="k-wide">
              <div className="k-innerhead">
                <button type="button" className="k-textlink" onClick={() => go(tabScreen)}><span aria-hidden="true">←</span>{t("kit.back")}</button>
                {!ownTitle && def.titleKey && <h1 className="k-title">{t(def.titleKey)}</h1>}
              </div>
            </span>
            {page}
          </main>
        ) : framed ? <main className="k-main">{page}</main> : page}
        {def.layout === "tab" && (
          <BottomTabs tabs={TABS.map((x) => ({ id: x.id, label: t(x.key), icon: x.icon, on: def.tab === x.id, onClick: () => go(x.screen) }))} />
        )}
      </div>
      </DeviceFrame>
    </>
  );
}
