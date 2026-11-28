# ProPoojaPaath design mock (pandit site + admin portal)

The improved clickable mock the owner signs off before real screens are built. The look is
`reference/PPP_Mock` (cream, maroon and gold; Marcellus and Mukta; the glowing lotus; the rider bar;
the turning mandala). The brief is `docs/design-decisions.md`; the functionality is
`docs/phase-1-plan.md`. Everything runs on sample data; nothing talks to a server.

React 18 + TypeScript + plain CSS, bundled with esbuild into two static sites:

- `apps/mockups/pandit-mock/` (start screen: the opening reveal)
- `apps/mockups/admin-mock/` (start screen: portal sign-in)

Each has `index.html` (an HTML fragment: title, viewport-fit meta, one Google Fonts link, app.css,
`#root`, app.js), `app.js` (React bundled), `app.css`, `assets/` (the mock's PNGs).

## Commands (run in `apps/design-mock`)

```sh
npm install           # once; exact versions, package-lock.json kept
npm run build         # both sites (node build.mjs pandit | admin for one)
npm run typecheck     # tsc --noEmit
```

Preview: `node apps/mockups/serve.mjs` (from the repo root), then
http://localhost:4310/pandit-mock/ and http://localhost:4310/admin-mock/ (add `?theme=dark`).
Stop the server when done.

## Screenshots (one command)

From the repo root. One private server and one browser per run, both stopped at the end; uses the
installed Edge (downloads nothing). Run one at a time.

```sh
node apps/mockups/tools/mockshots.mjs --site pandit-mock --run kit --screens kit --sizes 390x844 --themes light,dark --langs en --hide-bar --slices 30
node apps/mockups/tools/mockshots.mjs --site pandit-mock --run home --screens home:new,home:verified,recite:countdown \
     --sizes 360x780,390x844,1280x800 --themes light,dark --langs en,hi
node apps/mockups/tools/mockshots.mjs --site admin-mock --run queues --screens listening@reviewer,expert@expert --sizes 390x844,1280x800
node apps/mockups/tools/mockshots.mjs --site pandit-mock --run all --screens all --sizes 390x844 --themes light --langs en
node apps/mockups/tools/mockshots.mjs --site pandit-mock --run reveal --screens reveal --motion 0,300,800,1600,3000
```

- Spec: `id[:state][@scenario-or-role]`; `all` = every screen in every state (from `PPP_MOCK.screens()`).
- Defaults: themes `light,dark`, langs `en,hi` (admin: `en`).
- Options: `--scenario`, `--role`, `--full-page`, `--slices N` (N extra one-screen shots scrolling down: readable
  pieces of a long page), `--reduced-motion`, `--hide-bar`, `--no-settle`, `--wait ms`, `--concurrency 3`,
  `--motion t1,t2,..` (frames over time, no settle).
- Platforms: `--platform website|android|ios` and `--device` (SCREENS.md, "Platforms"). With no `--sizes` the website
  uses 360x650,390x664,1280x800 and an app each device's own size.
- Output: `apps/mockups/.shots/<site>/<run>/<id>[-<state>][__<scenario>]__<platform>[-<device>]_<w>x<h>_<lang>_<theme>.png` and `report.json`
  with, per shot and summarised: horizontal overflow, elements past the right edge or with clipped text,
  text under 15px, touch targets under 48px, console errors, failed requests.
- OPEN THE IMAGES. The report alone does not say whether a screen looks right.

The older `shot.mjs` / `matrix.mjs` (for the direction-* trials) still work unchanged.

## Test hook (both sites)

```js
window.PPP_MOCK = {
  screens(),            // [{ id, pkg, name, states, layout }]: only what exists on the current platform
  go(screenId),         // navigate (same path as the mock bar)
  state(name),          // set the current screen's state
  setScenario(name),    // pandit: new | part-way | ready-to-submit | under-review | changes-requested | rejected | suspended | verified
  setRole(name),        // portal: super | reviewer | support | content | analyst | expert
  setLang(code),        // en | hi | ml (and the other nine; they fall back to English)
  setTheme(mode),       // light | dark | auto
  settle(),             // every animation to its resting frame; timers in the kit stop
  setBar(visible),      // show or hide the mock bar
  setPlatform(p, device?), // pandit: website | android | ios (+ device); admin: website only
  back(), home(),       // press system Back / the Android Home key
  current(), scenarios(), roles(), platforms()
}
```

Every method returns a promise that resolves after the change is painted.

## Platforms

The pandit side is a website, an Android app and an iOS app; the portal is a website only. The mock shows all three
with one look (same tokens, type, components and motion): the Platform switch in the mock bar (or
`PPP_MOCK.setPlatform`) only changes which screens and states exist, the safe areas, the neutral system stand-ins
(tagged "System") and a few words. The website is the default; platform and theme are never saved between visits;
the hash stays `#<screen-id>`. Website only: the wide layout from 760px (top bar with pills, "Go back" above inner
pages, "Save and exit" on steps), hover styles on hover-capable devices only, `open-browser`. Apps only: the device
frame, the launch frame before the reveal, `update-app`, Sign in with Apple (iOS).

The mock bar sits in the page flow above everything and scrolls away with the page. In the apps the device frame
fits the window BELOW it: the bar publishes its own height on `:root` as `--mb-h` (0 when hidden; it follows
wrapping and "More"), and the device column is at least `100dvh - --mb-h` tall. So the default view, bar showing,
is a true phone screen: at scroll 0 the status bar starts right under the bar and the column ends at the window's
bottom edge, where the Android keys, the gesture handle or the home indicator lie over its last `--safe-bottom`
pixels, exactly as with the bar hidden. Short-screen adaptations do not use `@media (max-height)` (it reads the
whole window): the bar also sets fit tiers on `:root` (`data-fit="h800 h720 h700 h680 h620"`, each tier present when
the phone's screen is that tall or less; in the apps the screen is the window below the bar, on the website the
whole window), and CSS reads them as `:where(:root[data-fit~="h700"]) .x { ... }`. So with the bar showing a
320x640 phone is laid out as a 584px screen (tier h620): the start screens' logo shrinks, the recitation takes its
height from the bar, the puja row, the gaps and the slot (never from the camera frame, which stays about 170px wide
with nothing inside it cut), and the gold button stays above the keys. Consent, identity, the mic and camera check and
"How families see you" keep their gold button in a pinned foot (as the sign-up steps), so it is never under the
keys on any height. "More" closes when the bar is hidden, so the bar comes back on one row; a triple click that
brings it back clears the text selection it makes. From 900px wide the bar's controls flow in its own rows (one
row at 1440, two at 1024 and 1280).

SCREENS.md, "Platforms", has the details: per-platform screens and states, safe areas, overlays, the System Back
table and the iOS swipe exceptions, the stand-ins, and **the rules the real builds must follow that the mock cannot
show** (in-app browser sign-in, website offline, Expo `userInterfaceStyle: "automatic"`, launch screen and splash in
`#FFF8EC` / `#1D0A08`, `forceDarkAllowed=false`, navigation-bar contrast off, `StatusBar style="auto"`, bundled fonts
per script, the iOS one-time-code field and the Android SMS User Consent API, the real Apple and Google buttons).

## Layout of the source

```
src/kit/          FOUNDATION. tokens.css (the only place colours live), base.css, kit.css, ops.css,
                  icons, motion (GlowLogo, LotusMark, LogoReveal, RiderBar, Turning, Milestone),
                  controls, surfaces, chrome (TopBar, BottomTabs, StepShell, GlobeButton...), camera, ops.
src/art/          ART BUILDER. index.ts is the contract (never change signatures); drawings.tsx holds every drawing;
                  Gallery.tsx is the #art route (every drawing at 96/56/40px, on cream and on maroon).
src/data/         FOUNDATION. pujas (26), shlokas, languages (12), pandits, festivals, status facts, staff, flow, scenarios.
src/i18n/         FOUNDATION. t(), useT(), pick(), registerStrings().
src/mock/         FOUNDATION. store, router, registry, hook, mock bar, placeholder.
src/pandit/       Shell.tsx, main.tsx, shared/flow.ts, kit/ (the #kit screen): FOUNDATION.
src/pandit/start  BUILDER start    src/pandit/about  BUILDER about    src/pandit/offer  BUILDER offer
src/pandit/verify BUILDER verify   src/pandit/app    BUILDER app
src/admin/        Shell.tsx, main.tsx, nav.ts: FOUNDATION.   src/admin/work BUILDER work   src/admin/manage BUILDER manage
```

## Ownership rules

- Edit only your package folder. Kit, data, i18n, mock, shells and `package.json` belong to the foundation /
  integrator. If you need a kit change, write it in your report; do not patch the kit.
- Keep the export names in your `screens.tsx` and the ids and states in your `index.ts` (the hook, the mock bar and
  SCREENS.md depend on them). You may add states; say so in your report.
- No new dependencies. No colour literal outside `src/kit/tokens.css`: use the tokens (`var(--gold)`, `var(--surface-maroon)`, ...).
- Your CSS: one file per package (e.g. `src/pandit/offer/offer.css`), imported from your screens, class names
  prefixed with your package (`offer-...`). Text never under 15px; touch targets at least 48px; labels wrap.
- Motion: every animation's resting style is its final frame (keyframes say where things come FROM).
  Use `useMotionTimer` (kit/motion.tsx) or `useReducedMotion()` for timers, so reduced motion and `settle()` hold none.
- No camera, microphone, location or other device APIs (use `CameraFrame`, `MapStandIn`). No alert/confirm/prompt.
  Forms never submit (use `type="button"` or `onSubmit={e => e.preventDefault()}`). No network requests.
- Browser storage: only through try/catch (the store persists language, scenario and role; never theme or platform).

## How a screen is written

```tsx
// src/pandit/offer/screens.tsx
import type { ScreenProps } from "../../mock/registry";
import { StepShell, StepFooter, Tile } from "../../kit";
import { PujaArt } from "../../art";
import { useT, pick } from "../../i18n";
import { useMock, setState } from "../../mock/store";
import { stepNumber, TOTAL_STEPS, nextAfter, backFrom } from "../shared/flow";
import "./offer.css";

export function ChoosePujas({ state, setState: setScreenState }: ScreenProps) {
  const t = useT();
  const s = useMock();
  return (
    <StepShell step={stepNumber("choose-pujas")} total={TOTAL_STEPS} title={t("offer.choose.title")}
      onBack={() => backFrom("choose-pujas")} footer={<StepFooter onNext={() => nextAfter("choose-pujas")} />}>
      ...
    </StepShell>
  );
}
```

- Kit options added at integration: `StepShell sticky` (footer sticks to the bottom on long steps; used by every
  about and offer step), `StepShell centred` and `className`; `PujaRing compact` and `className`; `Turning size`
  and `GlowLogo size` take a CSS length as well as pixels; `MapStandIn` hides its own km label when the chips show;
  a pressed primary button stays gold. The Availability tab uses the offer package's `WeekGrid`.
  `StepShell onExit` (the wide website's "Save and exit"; default Home); ScreenDef `hasTitle` (an inner screen that
  draws its own heading); `.k-textlink` (a link-style button). Hover rules go inside `@media (hover: hover)`.
  `PujaRing` sizes come from its `size` prop (`--k-ring`): resize a ring with the prop, not with width/height in CSS,
  or the room kept for the being-checked mandala no longer matches.
- `scratch.recitePuja` names the puja the recitation is for (set by Home and My pujas; cleared on a scenario switch).
- `state` is the screen state from the registry (default = first). Render that state; to move between states,
  call `setState(name)` (the same path the hook uses). Put anything shared across screens in the store
  (`chosenPujas`, `pujaStates`, `flowIndex`, `scratch`).
- Layouts (registry `layout`): `bare` and `step` draw everything; `tab` and `inner` get the top bar (and the four
  bottom tabs on phones) from the shell; portal `console` gets the console top bar and side list; `gate` nothing.
- Home's states are the scenarios: setting a Home state switches the scenario (registry `onState`).
- The sign-up chain is `src/data/flow.ts` (18 steps). `nextAfter`, `backFrom`, `editStep`, `currentStep`,
  `useStations` are in `src/pandit/shared/flow.ts`.

## Adding words

Each package has `strings.ts` (pattern and rules in `src/pandit/start/strings.ts`):

```ts
import { registerStrings } from "../../i18n";
registerStrings("offer", {
  en: { "offer.choose.title": "Pujas you perform" },
  hi: { "offer.choose.title": "आप कौन सी पूजाएँ करते हैं" },
  ml: { "offer.choose.title": "നിങ്ങൾ ചെയ്യുന്ന പൂജകൾ" },
});
```

Keys are global: prefix them with the package name. English and Hindi complete for every package; Malayalam for
the kit, Home, the step shell, recitation and the language list. Data fields that carry their own languages
(`{ en, hi, ml }`) are read with `pick(value)`. Never put shloka TEXT anywhere: names only. Reuse reviewed wording
from `apps/mockups/shared/content.js` where the meaning matches. The portal is English only.
