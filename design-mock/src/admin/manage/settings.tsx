// Settings: staff and roles (the six roles as a matrix of ticks, invite by email with the
// authenticator always on), the append-only audit log, and the deletion requests list.
import { useState } from "react";
import type { ScreenProps } from "../../mock/registry";
import { PageHead, Button, Icon, Input, StatusBadge, Note, Toast, Avatar, GlowLogo, type IconName } from "../../kit";
import { STAFF, ROLES, SIGNED_IN, type RoleId, type Staff as StaffT } from "../../data/staff";
import { PANDITS } from "../../data/pandits";
import { SHLOKAS } from "../../data/shlokas";
import { RECORDINGS } from "../work/data";
import { decidedFact, recFact, idFact, recShloka, fmtWhen } from "../facts";
import { useMock } from "../../mock/store";
import { useViews } from "../work/parts";
import { MATRIX, ROLE_ICON, AUDIT, AUDIT_KINDS, AUDIT_ICON, DELETIONS, type AuditKind } from "./data";
import { TickCell, Lead } from "./parts";
import "./manage.css";

/* ------------------------------ Staff and roles ------------------------------ */

export function Staff({ state, setState }: ScreenProps) {
  const [people, setPeople] = useState<StaffT[]>(STAFF);
  const [toast, setToast] = useState<string | null>(null);
  if (state === "invite") {
    return <Invite onBack={() => setState("list")} onSent={(email, roles) => {
      setPeople([...people, { id: `s-${people.length + 1}`, name: email.split("@")[0], initial: email[0]?.toUpperCase() ?? "?", email, roles, lastSeen: "-", twoFactor: false, status: "invited" }]);
      setToast("Invite sent."); setState("list");
    }} />;
  }
  return (
    <>
      <PageHead title="Staff and roles" actions={<Button variant="primary" icon="plus" label="Invite staff" onClick={() => setState("invite")} />} />
      <ul className="mg-staff">
        {people.map((p) => (
          <li key={p.id} className="oc-card mg-person">
            <Avatar name={p.name} size={48} />
            <span className="mg-row__main"><strong>{p.name}</strong><span className="oc-muted mg-email">{p.email}</span></span>
            <span className="mg-person__roles">
              {p.roles.map((r) => <StatusBadge key={r} label={ROLES.find((x) => x.id === r)!.name} icon={ROLE_ICON[r]} />)}
            </span>
            <span className={`mg-2fa${p.twoFactor ? " is-on" : ""}`}>
              <Icon name="shield" size={20} />{p.twoFactor ? "Authenticator on" : "Invite sent"}
            </span>
          </li>
        ))}
      </ul>
      <h2 className="mg-section">What each role can do</h2>
      <div className="oc-tablewrap" role="region" aria-label="What each role can do" tabIndex={0}>
        <table className="oc-table mg-roles">
          <thead>
            <tr><th />{ROLES.map((r) => <th key={r.id} className="mg-roles__c"><span className="mg-roles__head"><span className="k-iconcircle"><Icon name={ROLE_ICON[r.id]} size={20} /></span>{r.name}</span></th>)}</tr>
          </thead>
          <tbody>
            {MATRIX.map((m) => (
              <tr key={m.cap}>
                <td><span className="mg-matrix__name"><Icon name={m.icon} size={20} />{m.cap}</span></td>
                {m.cells.map((c, i) => <td key={i} className="mg-roles__c"><TickCell v={c} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}

function Invite({ onBack, onSent }: { onBack: () => void; onSent: (email: string, roles: RoleId[]) => void }) {
  const [email, setEmail] = useState("new.person@propoojapaath.example");
  const [roles, setRoles] = useState<RoleId[]>(["reviewer"]);
  const [err, setErr] = useState("");
  const send = () => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setErr("Write a full email address."); return; }
    if (!roles.length) { setErr("Pick at least one role."); return; }
    onSent(email, roles);
  };
  return (
    <>
      <PageHead title="Invite staff" back={{ label: "Staff and roles", onClick: onBack }} />
      <div className="mg-invite">
        <form className="oc-card mg-invite__form" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <Input label="Email" type="email" icon="mail" value={email} onChange={(e) => { setEmail(e.target.value); setErr(""); }} />
          <fieldset className="mg-rolepick">
            <legend>Roles (one or more)</legend>
            {ROLES.map((r) => {
              const on = roles.includes(r.id);
              return (
                <button key={r.id} type="button" className={on ? "is-on" : ""} aria-pressed={on} onClick={() => { setRoles(on ? roles.filter((x) => x !== r.id) : [...roles, r.id]); setErr(""); }}>
                  <span className="k-iconcircle"><Icon name={ROLE_ICON[r.id]} size={20} /></span>
                  <span>{r.name}</span>
                  {on && <Icon name="check" size={20} className="mg-rolepick__tick" />}
                </button>
              );
            })}
          </fieldset>
          <div className="mg-always">
            <Icon name="shield" size={22} />
            <span><strong>Authenticator code</strong> Always required</span>
            <Icon name="lock" size={20} />
          </div>
          {err && <p className="oc-error" role="alert">{err}</p>}
          <Button variant="primary" icon="mail" label="Send invite" block type="submit" />
        </form>
        <section className="mg-mail" aria-label="The invite email">
          <div className="mg-mail__band"><GlowLogo size={40} /><span>ProPoojaPaath</span></div>
          <div className="mg-mail__body">
            <p className="mg-mail__from"><Icon name="mail" size={18} />ProPoojaPaath &lt;no-reply@propoojapaath.com&gt;</p>
            <strong className="mg-mail__title">You are invited to the ops console</strong>
            {roles.length > 0 && <p className="mg-mail__roles">As {roles.map((r) => ROLES.find((x) => x.id === r)!.name).join(" and ")}</p>}
            <ol className="mg-mail__steps">
              <li><span className="k-iconcircle"><Icon name="link" size={20} /></span>Open the link</li>
              <li><span className="k-iconcircle"><Icon name="key" size={20} /></span>Set a password</li>
              <li><span className="k-iconcircle"><Icon name="shield" size={20} /></span>Add the authenticator</li>
            </ol>
            <span className="mg-mail__btn">Accept the invite</span>
            <p className="oc-muted">The link works for 72 hours.</p>
          </div>
          <p className="mg-mail__foot">Satya Infology Private Limited · propoojapaath.com<br />You get this email because a super admin invited you.</p>
        </section>
      </div>
    </>
  );
}

/* ------------------------------ Audit log ------------------------------ */

export function Audit(_: ScreenProps) {
  const [kind, setKind] = useState<AuditKind | "all">("all");
  const s = useMock();
  // what was viewed and decided in this visit comes first, from the same store the pages write to
  const nameOf = (id?: string) => (PANDITS.find((p) => p.id === id)?.name.en ?? "").replace(/^Pt\.\s*/, "");
  // what was viewed and decided in this visit, from the same facts the pages write (src/admin/facts.ts)
  const views = useViews().map((v, i) => ({
    id: `v${i}`, t: v.t ?? 0, when: v.when, who: v.who, kind: (v.what.startsWith("Payout") ? "payout" : "identity") as AuditKind,
    what: `${/^Viewed/.test(v.what) ? v.what : "Viewed " + v.what.replace(/^(Identity|Payout): /, (_m, k: string) => k.toLowerCase() + " ")} · ${nameOf(v.pandit)}`, reason: v.why,
  }));
  const decisions = (s.scratch["work.decisions"] as Record<string, string> | undefined) ?? {};
  const decided = Object.entries(decisions).map(([id, d]) => {
    const f = decidedFact(s, id);
    return { id: `d${id}`, t: f?.t ?? 0, when: f ? fmtWhen(f.t) : "", who: f?.by ?? SIGNED_IN[s.role].name, kind: "decision" as AuditKind,
      what: d === "approve" ? `Approved ${nameOf(id)}` : d === "changes" ? `Asked ${nameOf(id)} for changes` : `Did not approve ${nameOf(id)}`, reason: f?.reason };
  });
  const heard = RECORDINGS.flatMap((r) => { const f = recFact(s, r.id); return f ? [{ id: `r${r.id}`, t: f.t, when: fmtWhen(f.t), who: f.by, kind: "decision" as AuditKind,
    what: `${r.kind === "audit" ? (f.result === "pass" ? "Let a pass stand for" : "Took back a pass for") : f.result === "pass" ? "Passed a recitation by" : "Did not pass a recitation by"} ${nameOf(r.pandit)} (${SHLOKAS[recShloka(r)]?.short})`, reason: f.label }] : []; });
  const checked = PANDITS.flatMap((p) => { const f = idFact(s, p.id); return f ? [{ id: `i${p.id}`, t: f.t, when: fmtWhen(f.t), who: f.by, kind: "decision" as AuditKind,
    what: f.result === "ok" ? `Verified the identity of ${nameOf(p.id)}` : f.result === "again" ? `Asked ${nameOf(p.id)} to send his identity again` : `Identity of ${nameOf(p.id)} not matched`, reason: f.reason }] : []; });
  const session = [...decided, ...heard, ...checked, ...views].sort((a, b) => b.t - a.t);
  const rows = [...session, ...AUDIT].filter((a) => kind === "all" || a.kind === kind);
  return (
    <>
      <PageHead title="Audit log" actions={<Button variant="small" icon="download" label="Export" />} />
      <Note icon="lock">Entries can never be changed or deleted.</Note>
      <div className="mg-filter mg-filter--gap" role="group" aria-label="Show">
        {AUDIT_KINDS.map((k) => (
          <button key={k.id} type="button" className={kind === k.id ? "is-on" : ""} aria-pressed={kind === k.id} onClick={() => setKind(k.id)}><Icon name={k.icon} size={20} />{k.label}</button>
        ))}
      </div>
      <ul className="mg-list">
        {rows.map((a) => (
          <li key={a.id} className="mg-audit">
            <span className="k-iconcircle"><Icon name={AUDIT_ICON[a.kind] as IconName} /></span>
            <span className="mg-row__main">
              <strong>{a.what}</strong>
              <span className="oc-muted">{a.who} · {a.when}</span>
            </span>
            {a.reason && <span className="mg-reason"><Icon name="chat" size={18} />{a.reason}</span>}
          </li>
        ))}
      </ul>
    </>
  );
}

/* ------------------------------ Deletion requests ------------------------------ */

export function Deletions(_: ScreenProps) {
  return (
    <>
      <PageHead title="Deletion requests" />
      <Lead icon="clock" title="Nothing to do here" line="Each account is deleted by itself 48 hours after the request." />
      <ul className="mg-list">
        {DELETIONS.map((d) => {
          const pct = d.status === "scheduled" ? Math.round((100 * (48 - d.hoursLeft)) / 48) : 100;
          return (
            <li key={d.id} className="mg-del">
              <span className={`mg-clock${d.status === "kept" ? " is-kept" : ""}`} style={{ ["--pct" as string]: `${pct}` }}>
                <span>{d.status === "scheduled" ? `${d.hoursLeft}h` : <Icon name={d.status === "deleted" ? "check" : "close"} size={20} />}</span>
              </span>
              <span className="mg-row__main">
                <strong>{d.name}</strong>
                <span className="oc-muted">{d.phone} · asked {d.asked}</span>
              </span>
              <span className="mg-del__when">
                {d.status === "scheduled" && <><small>Deletes on</small><strong>{d.deletes}</strong></>}
                {d.status === "deleted" && <StatusBadge label="Deleted" tone="neutral" icon="check" />}
                {d.status === "kept" && <StatusBadge label="He cancelled" tone="good" icon="refresh" />}
              </span>
              <span className="mg-del__spacer" />
            </li>
          );
        })}
      </ul>
    </>
  );
}
