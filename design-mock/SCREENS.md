# Screens of the design mock

Every screen and state, its route (`#id`), the package that owns it, what it implements, and its acceptance
points. States: the first one is the default. Route = `#<id>`; the state is set from the mock bar or
`PPP_MOCK.state(name)`. Source of truth for ids and states: each package's `index.ts`.

**Acceptance points that apply to EVERY screen** (not repeated below):
PPP_Mock look (tokens only, Marcellus + Mukta, cards 16px / 1.5px, maroon surface, gold pill as the one primary);
one obvious next step; pictures and icons before words; light and dark finished to the same standard; English
and Hindi complete (Malayalam where marked ml); works from 360px with no sideways scroll; no text under 15px;
touch targets at least 48px; labels wrap and never clip; buttons keep one size when their label changes;
reduced motion and `settle()` show final frames and hold no timers; no console error; no network request.
Screenshot with `mockshots.mjs` at 360x780, 390x844 and 1280x800, light and dark, en and hi, and look at them.

## Pandit site (`apps/mockups/pandit-mock/`)

### start (src/pandit/start) - ml for the language list

| Route | States | Implements | Acceptance |
|---|---|---|---|
| reveal | playing, final | Decisions, Opening: lotus reveal on every opening; the mock's choreography | kalash, big petals, small petals, glow, sparkles, shine, name letter by letter; a tap skips; first open goes to #language, later to #home; reduced motion: final frame at once and a Continue button, no timer |
| language | default, chosen | Opening: full-screen language list | 12 languages each in its own script (LanguageList); a speaker on every row; choosing sets the language at once; one Continue |
| welcome | slide-1, slide-2, slide-3 | Opening: three welcome slides (28 Nov, as the website) | the logo with its glow in the two turning mandala rings stays still; only the title, the line and the button change (Next, Next, Get started); three dots, the current one a longer gold pill (each dot a 48px button); top bar: the name, the language button (opens #language), the sun or moon; Back on slides 2 and 3; Get started: the logo flies into sign-in |
| sign-in | empty, filled, error, sending | Plan: mobile mandatory, OTP | no Back (the small logo in the bar instead); +91 field, big gold "Send code"; error under the field; "sending" keeps the button size (Turning plain) |
| code | empty, sms-consent (android), quicktype (ios), filled, error, wait | Plan: OTP | OtpBoxes (6); resend wait shown as a ring and count; change number; Back to sign-in. Code accepted: a pandit with a profile (any Home scenario but new) goes to Home and the logo flies into the small logo at the top left; a new pandit goes on to the optional Google step and consent |
| google-link | default, linked | Decisions: Google optional | can be skipped; never required |
| consent | default, agreed | Plan: consent records | short, icon per point; one Agree button, pinned at the bottom with the full-terms link |

The travelling logo (`start/travel.ts`): ONE logo that moves instead of cutting, 0.95 s, `cubic-bezier(0.6, 0, 0.2, 1)`,
transform only, while the incoming screen fades in by opacity only. Reveal -> language list or Home; language Continue ->
the welcome rings; Get started on the last slide -> the logo above the sign-in title; an accepted code -> Home's top bar.
Only from a tap on the screen itself: a screen picked in the mock bar just shows. None with reduced motion or settle().
The landing logo is hidden only until the copy lands; a safety timer always removes the copy and shows the logo.

### about (src/pandit/about) - sign-up steps 1-5, all in StepShell

| Route | States | Implements | Acceptance |
|---|---|---|---|
| name-photo | empty, filled, error, saved | Profile: name, photo, DOB, gender | step 1/18 count; photo circle; error never hidden by the footer |
| experience | empty, chosen, error, saved | experience, spoken languages | years as big chips; languages in their own scripts |
| tradition | empty, chosen, fix, picker, error, saved | Decisions, Dharma | dharma (Sanatan, Jain, Buddhist, Sikh) above sampradaya; shakha, gotra, guru/gurukul; "fix" shows the reviewer's note |
| education | empty, chosen, camera, certificate, error, saved | education + optional certificate photo | certificate via CameraFrame stand-in |
| intro | empty, typed, dictating, video, video-added, error, saved | intro typed or dictated + optional 30 s video | dictate = mic button that glows; video optional |

### offer (src/pandit/offer) - steps 6-11, 13, 14

| Route | States | Implements | Acceptance |
|---|---|---|---|
| choose-pujas | none, some | Decisions, Choosing pujas | two-column grid of large Tiles with PujaArt over the name; selected = gold border and tick; 26 pujas |
| puja-details | first, same-as-previous, outlier-price | Decisions, Per-puja details | one short screen per puja; its picture; big "Same as the previous puja"; price with the suggested range; duration chips; switches (online by video call, outstation, team size) |
| service-areas | list, empty, map, fix | Decisions, Service areas | list (pin, place, distance), "Add another area", up to five; tapping one opens MapStandIn with circle and distance chips |
| weekly | default, changed | Availability as exact times (27 Nov) | the list of times: "Every week" (Monday first) and "One day only" (by date), each with a remove button; "Add a time" opens the form in place: From and To, "Repeats every week" on chosen days (Every day, Monday to Friday, Saturday and Sunday, or single days) or one date; end after start, no overlaps; default = empty list (sun picture, "No times added yet."), changed = sample times |
| days-off | default, leave-added | days off and leave | calendar cells 48px; leave as a range |
| festivals | default, answered | festival-day calendar | festival pictures; free / busy per festival |
| home-address | prefilled, edit | private home address | says it is private (lock icon); prefilled from DigiLocker |
| payout | choose, bank, upi, saved | payout optional | PayArt choices; numbers masked; skip allowed; never blocks |

### verify (src/pandit/verify) - steps 12, 15-18 - ml for recitation

| Route | States | Implements | Acceptance |
|---|---|---|---|
| identity | choose, digilocker, digilocker-handoff, digilocker-done, selfie, id-photo, id-back, being-checked, verified, not-verified | Decisions, Identity | choose: the plain question "Which identity document will you show?", the five documents as picture tiles (each with front and back, front only or photo page; a tile opens the ID photo), how it goes in three pictures, DigiLocker as the other way, and "Do this later" (on to the next step); selfie in CameraFrame portrait |
| device-check | default, system-ask (android, ios), mic-ok, camera-ok, blocked, blocked-safari (website), no-camera (website) | Plan: mic and camera check | pictures (HintArt mic/camera); system-ask = the system permission prompt over the step; blocked shows how to allow (blocked-safari: the Safari "aA" steps; no-camera: a computer with no camera); "Do this later" under the gold button (on past the recitation) |
| recite | ready, countdown, recording, interrupted (all platforms), review, sending, verified, checking, not-passed, tries-used | Decisions: Shloka reveal, Passed, Not passed, Being checked | one stable layout; ready shows only the puja picture + name + one Record; shloka NAME large inside the frame in 3-2-1 and while reciting; passed = lotus blooms in the same frame, gold tick, "Verified", the puja picture lights, next-puja button, about 2.5 s, tap skips, nothing else moves; not passed = one HintCard, TryMarks with one dimmed, "Record again", no red, never "failed", never a number; checking = Turning in the frame + "Our team will listen"; tries used = "ask for a human review" |
| profile-preview | default | Plan: preview | what families will see; edit links |
| submit | default, notify-ask, notify-system (android, ios), sms (website), submitted | Plan: submit + notifications | a recitation left for later is named ("Our team needs to hear one recitation...") with "Recite now"; notification question before the device prompt (notify-system: the system prompt itself; the website asks for SMS alerts instead); Milestone lotus once |

### app (src/pandit/app) - tabs and inner pages - ml for Home

| Route | States | Layout | Implements | Acceptance |
|---|---|---|---|---|
| home | new, part-way, ready-to-submit, under-review, changes-requested, rejected, suspended, verified, after-recitation | tab | Home as the website (28 Nov) | muted "Namaste, {name}" and the heading "Your knowledge, found by the families who need it" (the paragraph on wide screens); the maroon "Your next step" card: status badge (to Updates), the progress bar with the logo riding its front edge, one guidance line (with the time), one gold button, for every state; the notice card when action is needed (the marked parts, the reason and re-apply date, the hold reason); "What you can do here" four action cards with ticks; his pujas in rings; "What you get with ProPoojaPaath" four maroon cards (a sideways strip on a phone); "How it works" three numbered steps. Wide: greeting left, card right, four across, steps three across |
| my-pujas | default | tab | Puja picture | every chosen puja's PujaRing and state; verify to unlock |
| availability | default, paused, saved | tab | Availability + pause switch | "When you are free": the same exact-times list as the sign-up step (sample times), days off, festivals; Save / Saved same size |
| profile | default, verified | tab | Decisions, Profile tab | maroon identity card; SectionTiles (icon + tick or empty ring) that reopen the step with Edit; "See how families will see you"; share link; refer; Help, language, account rows |
| public-preview | default, share-sheet (android, ios), shared | inner | public profile | no phone or address; the share button pinned at the bottom on a phone; in the apps only a share target (WhatsApp, Messages, Mail or Gmail, Copy) gives "shared": closing the sheet without a choice (system Back, Escape, its close control, a tap on the scrim) returns to the state it was opened from |
| refer | default, share-sheet (android, ios), shared | inner | refer-a-pandit | share link (the share sheet as on public-preview); tracking only |
| updates | default, empty | inner | mock Updates | timeline then all updates; opening marks read |
| help | default | inner | help | WhatsApp, phone, email rows; how-to videos |
| account | default, paused, delete-ask, delete-requested | inner | settings | sign-in methods; notifications; voice; pause switch; delete (48 h) as a small link |
| assisted | ask, allowed, ended | bare | assisted access | "Allow Meera from ProPoojaPaath for 24 hours"; never asks for his code |
| update-app, offline, open-browser | default | bare | system screens (update-app: Android and iOS only; open-browser: website only) | one picture, one line, one button |

Wide top bar (760px+, `kit/chrome.tsx` TopBar): pills Home, My pujas, Availability, Help and contact; the language button;
the sun or moon; the bell; his initial in a circle opening his menu: name and masked number, My profile, Availability, Get
verified (recite), a line, Settings (My account), Help and contact, Refer a pandit, Privacy policy (Help, which links it), a
line, Sign out (sign-in). Phones keep the four bottom tabs.

### kit (foundation)

| Route | States | Acceptance |
|---|---|---|
| kit | default, system-dialog, system-notify, system-mic, system-share (android, ios), system-sms (android), system-quicktype (ios) | every kit component in its states; reads as the PPP_Mock brand next to the mock's screenshots in both themes; the website shows no system stand-ins (the browser has its own prompts) |

### art (src/art)

| Route | States | Acceptance |
|---|---|---|
| art | cream, maroon | every drawing (26 pujas, stages, hints, documents, payout, categories, times, marks) at 96, 56 and 40px with its name; on the cream page and on the maroon surface |

## Portal (`apps/mockups/admin-mock/`) - English only

Side list groups: Work (Dashboard, Pandits, Listening, Identity checks, Change requests, Helping pandits),
Content (Pujas and shlokas, Expert approvals, Festivals, Translations, Videos voice alerts), Insights (Analytics),
Settings (Staff and roles, Audit log, Deletion requests). Each role sees only its items (`src/admin/nav.ts`);
the Expert sees only Expert approvals. Under 760px only the three queues and Expert approvals are shown; other pages ask for a computer.

### work (src/admin/work)

| Route | States | Phone | Implements | Acceptance |
|---|---|---|---|---|
| signin | password, code, error | yes | email invite + password + mandatory authenticator code | glowing logo; code step |
| no-access | default | yes | mock no-access | glowing logo, one line, sign out |
| dashboard | default | no | queues + status counts | StatTiles linking to the queues; Bars |
| pandits | default, filtered, empty | no | Decisions, Pandit list | one "what is needed next" badge per row |
| pandit | overview, identity, pujas, recitations, areas, history, ask-changes, reject, decided | no | Decisions, Pandit page | tabs; the review checklist + DecisionCard on the right on every tab; approve needs no reason; ask-changes marks sections + message; identity views logged (masked for support) |
| listening | default, labelled, audit, empty | yes | Decisions, Listening | one recording at a time; video beside the text; score details; labels; Passed / Not passed; Next |
| identity-checks | default, documents, empty | yes | identity manual review | document vs selfie side by side; decision |
| change-requests | default, payout, empty | yes | profile change requests | old vs new; accept / decline |
| helping | list, waiting, helping, locked-step | no | Decisions, Helping a pandit | HelpingStrip; his own step screens; bank and recitation show a lock |
| suspend | suspend, reinstate | no | suspend / reinstate | reason from a short list + note |

### manage (src/admin/manage)

| Route | States | Implements | Acceptance |
|---|---|---|---|
| catalogue | pujas, shlokas, puja | catalogue | 26 pujas, price hint ranges, required shlokas |
| shloka | text, variants, reference, gate, pass-mark, history | shloka versions | versions, variant readings, reference recording, publish gate (>= 90 / < 40), pass mark + scoring mode with history (super admin only) |
| expert | default, sent-back, empty (phone: yes) | Decisions, Expert role | read the text, hear the reference recording, Approve or Send back with a note |
| festivals | default, edit | festival editor | region and tradition tags |
| translations | strings, feedback | overrides + wording-feedback inbox | per language, without a release |
| media | videos, voice, alerts | how-to videos, voice clips, alert templates | DLT id per SMS template |
| staff | list, invite | six roles, invite | invite by email; 2FA status |
| audit | default | audit log | append-only; filters |
| deletions | default | deletion requests | runs by itself 48 h after the request |
| analytics | funnel, status, turnaround, pass-rates, coverage | analytics dashboards | funnel by step, status counts, reviewer turnaround, pass rates per shloka, coverage map stand-in |

## Platforms (website, Android app, iOS app)

The pandit side ships as a website, an Android app and an iOS app; the portal is a website only. The look never
changes per platform (same tokens, type, components, motion). A platform only decides which screens and states
exist, the safe areas, the neutral system stand-ins and a few words. The default is the website; platform and theme
are never saved between visits. The hash stays `#<screen-id>`; platform and device are never in it.

**Switching.** Mock bar (pandit): Platform (Website / Android / iOS) and, in the apps, Device (Android: `buttons`
3-button, `gesture`; iOS: `notch`, `se`, `island`). Hook: `PPP_MOCK.setPlatform("ios", "island")`,
`current().platform` / `.device`, `platforms()`. Optional link: `?platform=android&device=gesture` (nothing depends
on a query string). A screen missing on the new platform goes to Home with the mock-only toast "Not on this
platform"; a missing state falls back to the default state. `go()` and `state()` throw for a screen or state that
does not exist on the current platform. The data lives in `src/mock/devices.ts`.

**How a screen reads it.** `const { platform, device, app } = usePlatform()` (from `src/mock/store`), to choose
words, the Apple button or a stand-in. CSS never restyles per platform; only the safe areas read
`:root[data-platform][data-device]` (tokens.css). The website has no `data-platform` and zero safe areas (the host
skeleton already pads :root).

**Platform-only screens and states** (ScreenDef in the package's `index.ts`):

```ts
{ id: "update-app", ..., platforms: ["android", "ios"] }                                 // the screen exists only there
{ id: "code", ..., statePlatforms: { "sms-consent": ["android"], quicktype: ["ios"] } }  // unlisted states: everywhere
```

The first (default) state must exist everywhere the screen does (checkRegistry warns). The mock bar, `screens()` and
`mockshots --screens all` list only what exists on the platform. Already marked: update-app (android, ios),
open-browser (website).

**Safe areas.** Use `var(--safe-top)` and `var(--safe-bottom)` (tokens.css: android buttons 24/48, gesture 24/24;
ios se 20/0, notch 47/34, island 59/34; website 0/0). The kit top bar, step bar, recitation bar, bottom tabs, step
foot, sheet and toast already add them. A **bare** screen draws everything itself, so it pads its own top and
bottom (`padding-top: calc(Npx + var(--safe-top))`, the bottom likewise). The device frame
(`src/mock/DeviceFrame.tsx`, mock chrome only) draws the status bar, the notch or island, the Android nav bar (live
Back and Home keys) or the gesture handle, and the iPhone home indicator, all in `var(--ink)` over the screen's own
background. On a computer the app is a device-width column on a neutral backdrop; the website never has a frame. With the
mock bar showing, the device's screen is the window BELOW the bar (`src/mock/frame.css`: the column's min-height is
`calc(100dvh - var(--mb-h))`, `--mb-h` being the bar's measured height, 0 when hidden): at scroll 0 the column ends at
the window's bottom edge, under the fixed keys, handle or home indicator. The bar is one row (56px) from 320px wide up;
with "More" open it is about 330-380px tall, so the screen below it is shorter: a screen that fitted then scrolls,
nothing overlaps, and the column shrinks back when "More" closes. The overlay layer (sheets, system
stand-ins) starts under the part of the bar still on screen (`--mb-vis`) and follows it as the bar scrolls away.
Nothing in the frame may use `100dvh`, `100vh` or `innerHeight` on its own; use the remaining height. Height-based
adaptations use the fit tiers, never `@media (max-height)`: `src/mock/MockBar.tsx` sets `data-fit` on `:root` to the
tiers (h800, h720, h700, h680, h620) at or above the phone screen's height (apps: the window below the bar; website:
the window), read as `:where(:root[data-fit~="h700"]) .x`. h620 is the very short screen (320x640 and the iPhone SE
with the bar showing): smaller logo on the start screens, Welcome's block a little tighter, and in the recitation the
camera frame keeps about 170px of width (172x229 at 320x640, 219x292 on the SE; everything inside it whole): the height
comes from the step bar's padding, a smaller puja ring in the puja row, 4px gaps, a 68px slot and the bottom padding,
and inside the frame the padding, the headset and hint pictures are smaller; the gold button still ends above the keys
(at least 20px above the SE's bottom edge). h800 with a price note on puja-details: the puja picture at half size, so the note shows above
the pinned "Next puja". Pinned gold foot (bottom: 0, padded by `--safe-bottom`): every sign-up step, consent (the
language list's foot), identity's states with a button, device-check, and "How families see you" (phone only).

**Overlays.** Kit `Sheet` and `Toast` portal into the overlay layer (`src/kit/overlay.ts`): the device's screen in
the apps, the window on the website. Anything else that must be `position: fixed` to the screen portals there too:
`const root = useOverlayRoot(); return root ? createPortal(el, root) : null`. The layer is an `app` container, so
`@container app` rules still apply inside it. The kit toast sits above the bottom tabs only on tab screens (phone).

**System Back** (`src/mock/back.ts`). The Android Back key and Escape (android and ios) call `systemBack()`; on the
website the browser's Back steps through the history the router pushes (a screen change pushes, a state change
replaces; every history call is guarded for sandboxed iframes). On iOS, Escape stands for system Back in general
(any way the system takes him off the screen), not for the edge swipe: during the countdown or the recording it
shows "interrupted" (P-24), as Android's Back does. The first that applies wins:

| Order | What | Result |
|---|---|---|
| 1 | an open Sheet or system stand-in | it closes (each registers itself while open); the share sheet closed this way shares nothing (public-preview and refer go back to the state they were in, never to "shared") |
| 2 | the screen's own handler, `useSystemBack(fn)` | `fn()`; return `false` to pass the press on. recite: countdown or recording becomes interrupted (no try used); sending stays; the verified bloom jumps to its end state first, the next press is the on-screen Back. submit: submitted goes to notify-ask |
| 3 | the back table in `src/pandit/Shell.tsx` | name-photo: exit (opened from Profile's Edit: back to Profile); code: sign-in; assisted ask: as "Do not allow" (Home); update-app: exit |
| 4 | a step screen (StepShell registers its `onBack`) | the step's Back |
| 5 | layout default | inner: its tab; a tab other than Home: Home; Home and bare screens: exit |

"Exit" shows the mock-only toast "App closed (system back)". Register a handler only while it applies:

```ts
useSystemBack(recording ? () => setState("interrupted") : null);   // recite (verify builder, P-23)
useSystemHome(recording ? () => setState("interrupted") : null);   // the Android Home key
```

On iOS the edge swipe does the same as the on-screen Back; it is off during the recitation countdown, recording,
sending and the verified bloom, the DigiLocker hand-off, update-app and assisted (the mock has no swipe stand-in;
Escape is system Back, above). Test with `PPP_MOCK.back()` and `PPP_MOCK.home()`.

The website's own Back (browser button, Android Chrome's back gesture):

- an open Sheet has its own history entry (same address), so Back closes the sheet first and stays on the screen
  (`holdSheetEntry` in `src/mock/router.ts`; guarded, so in a sandboxed iframe Back simply leaves the screen);
- Back during the recitation countdown or recording leaves the screen at once (the browser cannot be stopped);
  coming back to it (Forward) shows "interrupted" (no try used) (`setReturnState` in the router). The real website
  must do the same: a recording cut by navigation never uses a try.

**Edge-to-edge (Android 3-button).** The apps draw under transparent system bars with navigation-bar contrast off,
so on pages that scroll without a sticky footer (account, help, profile-preview, delete-ask) rows pass under the
Back, Home and Recents keys mid-scroll. That is the intended edge-to-edge behaviour; the page end is padded by
`--safe-bottom`, so nothing is ever left under the keys at rest.

**System stand-ins** (`src/mock/system.tsx`): mock-only, neutral `--mock-*` colours, a "System" tag, following the
platform. Open each from the `#kit` states `system-dialog`, `system-notify`, `system-mic`, `system-sms`,
`system-quicktype`, `system-share`.

| Piece | Use |
|---|---|
| `<SystemDialog title body buttons={[{ label, onClick }]} onBack />` | Android Material dialog / iOS alert (three buttons stack) |
| `<NotificationPrompt onAllow onDeny />` | Android 13 / iOS notification permission |
| `<PermissionPrompt kind="mic" onAllow onDeny onOnce />` (or `kind="camera"`) | runtime permission (Android: While using the app / Only this time / Don't allow) |
| `<SmsConsentSheet code onAllow onDeny />` | Android SMS User Consent showing the PPP_OTP message |
| `<QuickTypeBar code onPick />` | iOS "From Messages 482916" over a number pad; while shown, :root has `--pf-keyboard`, so pad the screen with `padding-bottom: var(--pf-keyboard, 0px)` |
| `<ShareSheet url onClose={(choice) => ...} />` | system share sheet (Copy writes the clipboard, rejection caught); `choice` is the target, or `"close"` when he closed it without choosing (system Back, Escape, the close control, the scrim): treat only a target as shared |
| `<InAppBrowserBar domain onClose />` | Custom Tab / Safari view header, in the page flow, first on the screen (pads `--safe-top`) |

Each closes on system Back. Render them conditionally: `{state === "sms-consent" && <SmsConsentSheet ... />}`.
The kit `AppleButton` (`kind="signin"` or `"continue"`) is iOS only and never gold (`--apple-btn-*` tokens).

**The website only.** No device frame, status bar or fake address bar: the browser window is the frame, and a
phone browser is simply the narrow website (preview it at 360x650 Android Chrome or 390x664 iPhone Safari, the
visible areas). On the wide website (760px and up):

- The top bar holds the brand, the four tabs as pills, the globe, the bell and the photo. From 760 to 1023px the
  globe is the icon only and the pills are a little tighter; from 1024px the globe names the language. The brand
  name never breaks and the photo is never cut, in English, Hindi and Malayalam (checked at 760, 768, 800, 1024, 1280).
- Inner pages (Updates, Help, My account, Refer, How families see you) keep the bar and show a small "Go back" link
  above the page title. A screen that draws its own heading sets `hasTitle: true` on its ScreenDef (Help and Refer
  do), and the shell then adds only the link.
- Step screens show "Save and exit" (to Home) in the step bar, between the rider bar and the speaker. Never on
  phones or in the apps.
- Hover styles exist only on devices that can hover (`@media (hover: hover)`), so a tile tapped on a phone does not
  keep the gold border that means "selected".
- Theme and platform are never saved: every visit starts on Auto (the theme follows the phone or computer) and on the
  website. The mock bar and `?theme=` force Light or Dark for that visit only.

**The apps only.** Each opening starts with about 400 ms of the system launch frame (the opening's background with the
still logo, no glow, no motion), then the reveal plays. Reduced motion and `settle()` skip it. The 760px wide layout
never appears in the apps.

**What the mock cannot show (rules for the real screens).**

- `open-browser` is website only: inside an in-app browser (WhatsApp, Instagram, Facebook), the website's "Sign in
  with Google" leads there, because Google blocks sign-in in embedded web views.
- Offline on the website appears only when the connection drops while the page is open (there is no service worker);
  "Try again" stays on the same screen.
- `update-app` is app only (a forced update); the website has no "new version, reload" banner.
- Sign in with Apple is iOS only (`AppleAuthenticationButton`, Apple's colours, never gold). The real Google buttons
  use the official Google "G" mark.
- One-time code: on iOS ONE `TextInput` with `textContentType="oneTimeCode"` (the boxes are drawn over it); on Android
  the SMS User Consent API. Never ask for SMS-read permission.

Both themes in the real apps (Expo / React Native):

- `userInterfaceStyle: "automatic"` (the theme follows the phone; no in-app theme switch is saved).
- Launch screen and Android 12+ splash: background `#FFF8EC` in light and `#1D0A08` in dark, the still logo centred,
  so there is no white flash in dark.
- Android: `forceDarkAllowed="false"`; navigation-bar contrast enforcement off (the screen's own background runs
  behind transparent system bars); `StatusBar style="auto"`.
- Safe areas on every screen (react-native-safe-area-context): the top bar, step bar and recitation bar start below
  the status bar; the tabs, step footers, sheets and toasts end above the gesture bar or home indicator.
- Fonts bundled per script: Marcellus and Mukta, Noto Serif and Noto Sans for the other scripts. Never the system
  fallback, never Georgia or a generic "serif". (The mock keeps Anek Malayalam for Malayalam body text: with Noto
  Sans Malayalam the tab and journey labels clip or run together at 320px, so the real app must check the same
  labels at 320, 360 and 375 if it bundles Noto Sans Malayalam.)
- Portrait phone layouts only: no landscape or iPad layout.
- The reference Expo app's missing safe areas, missing status-bar handling and Georgia fonts are gaps, not the design.

**Screenshots of a platform.**

```sh
node apps/mockups/tools/mockshots.mjs --site pandit-mock --run p-x --platform android --device buttons,gesture --screens home,recite:countdown --themes light,dark --hide-bar
node apps/mockups/tools/mockshots.mjs --site pandit-mock --run p-x --platform ios --device all --screens home
node apps/mockups/tools/mockshots.mjs --site pandit-mock --run p-x --platform website --sizes 360x650,390x664,1280x800 --screens home
```

With no `--sizes`, an app uses each device's own size (360x780, 412x915, 375x667, 390x844, 430x932) and the website
uses 360x650 and 390x664 (the visible Android Chrome and iPhone Safari areas) and 1280x800. The apps refuse widths
of 760 or more; admin-mock refuses any platform but website. File names:
`<id>[-<state>][__<scenario>]__<platform>[-<device>]_<w>x<h>_<lang>_<theme>.png`.
