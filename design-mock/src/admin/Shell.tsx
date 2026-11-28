// The portal shell (foundation): the console top bar with the "Ops console" pill, the maroon grouped
// side list (in a sheet under 760px), and the role gate. Under 760px only the three daily queues
// (screens with phoneOk) are shown; other pages ask for a computer.
import { useEffect, useRef, useState } from "react";
import { useMock } from "../mock/store";
import { go, screenById, currentState } from "../mock/router";
import { getState } from "../mock/store";
import { MockBar } from "../mock/MockBar";
import { ConsoleTopBar, SideList, Sheet, NeedsComputer, EmptyState, Button } from "../kit";
import { SIGNED_IN, ROLES } from "../data/staff";
import { navFor, navItem, allowed, homeFor } from "./nav";
import { useCounts } from "./counts";

function useWide(min = 760) {
  const q = `(min-width: ${min}px)`;
  const [wide, setWide] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [q]);
  return wide;
}

export function AdminShell() {
  const s = useMock();
  const wide = useWide();
  const [menu, setMenu] = useState(false);
  const counts = useCounts();
  // A role switched from the mock bar (or the hook) lands on that role's first page when the
  // current page is not one it may open. The lock page stays for links opened directly.
  const lastRole = useRef(s.role);
  useEffect(() => {
    if (lastRole.current === s.role) return;
    lastRole.current = s.role;
    const cur = screenById(getState().screen);
    const it = cur?.nav ? navItem(cur.nav) : undefined;
    if (cur && cur.layout !== "gate" && it && !allowed(s.role, it)) go(homeFor(s.role));
  }, [s.role]);
  const def = screenById(s.screen);
  if (!def) return null;
  const Screen = def.component;
  const page = <Screen key={def.id} state={currentState()} setState={(x) => go(def.id, x)} />;
  if (def.layout === "gate") {
    return <><MockBar site="admin" /><div className="oc" lang="en">{page}</div></>;
  }
  const me = SIGNED_IN[s.role];
  const item = def.nav ? navItem(def.nav) : undefined;
  const permitted = !item || allowed(s.role, item);
  const groups = navFor(s.role).map((g) => ({
    id: g.id, label: g.label,
    items: g.items.map((i) => ({
      id: i.id, label: i.label, icon: i.icon, count: i.count === undefined ? undefined : (counts as unknown as Record<string, number>)[i.id] ?? i.count,
      on: def.nav === i.id && !(i.id === "pandits" && s.screen === "pandits" && currentState() === "needs-review") || (i.id === "applications" && s.screen === "pandits" && currentState() === "needs-review"),
      onClick: () => { setMenu(false); go(i.screen, i.state); },
    })),
  }));
  const side = <SideList groups={groups} footer={<><strong>{me.name}</strong><span>{ROLES.find((r) => r.id === s.role)?.name}</span></>} />;
  let body = page;
  if (!permitted) {
    body = <EmptyState icon="lock" title="Your role cannot open this page" note="Ask a super admin if you need it." action={<Button variant="primary" label="Go to my first page" onClick={() => go(homeFor(s.role))} />} />;
  } else if (!wide && !def.phoneOk) {
    // only the phone queues this role may open
    const queues = navFor(s.role).flatMap((g) => g.items).filter((i) => i.count !== undefined && screenById(i.screen)?.phoneOk);
    body = <NeedsComputer queues={queues.map((i) => i.label.toLowerCase())} onQueue={queues[0] ? () => go(queues[0].screen, queues[0].state) : undefined} />;
  }
  return (
    <>
      <MockBar site="admin" />
      <div className="oc" lang="en" data-screen={def.id}>
        <ConsoleTopBar name={me.name} sub={ROLES.find((r) => r.id === s.role)?.name} onBrand={() => go(homeFor(s.role))} onMenu={() => setMenu(true)}
          menu={[{ label: "Sign out", icon: "out", onClick: () => go("signin") }]} />
        <div className="oc-frame">
          <span className="oc-wide">{side}</span>
          <main className="oc-main">{body}</main>
        </div>
        <Sheet open={menu} onClose={() => setMenu(false)} title="Menu">{side}</Sheet>
      </div>
    </>
  );
}
