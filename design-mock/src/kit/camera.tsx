// Stand-ins for device things the mock may not touch: a drawn camera frame (no camera API) and a
// drawn map with the radius circle and distance chips (no map service).
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "./icons";
import { Chips } from "./controls";
import { useT } from "../i18n";

export type CameraRing = "none" | "recording" | "verified" | "waiting";

/**
 * The camera frame used by the recitation and the selfie. A drawn person and a face guide stand in
 * for the camera. `ring`: recording = the gold breathing ring; verified = solid glowing gold.
 * `overlay` is drawn centred over the picture (the shloka name in the countdown, the turning
 * mandala while being checked, the lotus bloom when verified). `chip` sits top left.
 */
export function CameraFrame({ ring = "none", overlay, chip, faceGuide = true, portrait = false, dim = false, plain = false, label }: {
  ring?: CameraRing; overlay?: ReactNode; chip?: ReactNode; faceGuide?: boolean; portrait?: boolean; dim?: boolean;
  /** A plain maroon video panel with a faint lotus (no drawn person): the portal's recording player. */
  plain?: boolean; label?: string;
}) {
  const t = useT();
  return (
    <div className={`k-camera is-${ring}${portrait ? " is-portrait" : ""}${dim ? " is-dim" : ""}`} role="img" aria-label={label ?? t("kit.cameraAria")}>
      {!plain && (
        <svg className="k-camera__scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {/* the reference mock's soft abstract stand-in: a head and shoulders with a soft gold halo,
              no facial features and no camera */}
          <ellipse className="k-camera__halo" cx="200" cy="126" rx="52" ry="58" />
          <path className="k-camera__figure is-body" d="M84 300c6-50 52-80 116-80s110 30 116 80Z" />
          <ellipse className="k-camera__figure" cx="200" cy="126" rx="42" ry="48" />
        </svg>
      )}
      {plain && (
        <svg className="k-camera__mark" viewBox="0 0 96 96" aria-hidden="true">
          <path d="M48 70C40 60 40 44 48 30C56 44 56 60 48 70Z" />
          <path d="M46 70C34 66 26 54 26 40C38 44 46 56 46 70Z" />
          <path d="M50 70C62 66 70 54 70 40C58 44 50 56 50 70Z" />
        </svg>
      )}
      {faceGuide && !overlay && (
        <div className="k-camera__guide" aria-hidden="true"><span /></div>
      )}
      {faceGuide && ring === "none" && !overlay && <p className="k-camera__hint">{t("kit.faceGuide")}</p>}
      {chip && <div className="k-camera__chip">{chip}</div>}
      {overlay && <div className="k-camera__overlay">{overlay}</div>}
    </div>
  );
}

/** The red-dot "Recording · 0:12" chip for the camera frame. */
export function RecChip({ seconds }: { seconds?: number }) {
  const t = useT();
  const s = seconds ?? 0;
  return <span className="k-recchip"><i aria-hidden="true" />{t("kit.recording")}{seconds !== undefined ? ` · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : ""}</span>;
}

/**
 * A drawn map with the service-area circle and distance chips (as the mock's service-area step).
 * The circle grows with the chosen radius. `place` is shown in a pin row above the map.
 */
export function MapStandIn({ radiusKm, onChange, options = [2, 5, 10, 15, 25, 50], place, showChips = true, showLabel }: {
  radiusKm: number; onChange?: (km: number) => void; options?: number[]; place?: string; showChips?: boolean;
  /** The km label on the map; by default hidden when the km chips are shown (they already say it). */
  showLabel?: boolean;
}) {
  const label = showLabel ?? !(showChips && onChange);
  const t = useT();
  const max = Math.max(...options);
  const pct = 18 + 74 * Math.sqrt(radiusKm / max);
  return (
    <div className="k-map">
      {place && <p className="k-map__place"><span className="k-iconcircle"><Icon name="pin" /></span><strong>{place}</strong></p>}
      <div className="k-map__view" role="img" aria-label={`${t("kit.mapAria")}: ${t("kit.km", { n: radiusKm })}`}>
        <svg viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect className="k-map__land" width="360" height="240" />
          <path className="k-map__park" d="M250 20h80v60h-80z" />
          <path className="k-map__water" d="M0 190c60-30 120 10 190-10s120-40 170-20v80H0Z" />
          <path className="k-map__road" d="M0 70h360M0 150h360M80 0v240M200 0v240M290 0v240" />
          <path className="k-map__road is-thin" d="M0 0l360 240M40 240 330 0" />
        </svg>
        <span className="k-map__circle" style={{ "--k-r": `${pct}%` } as CSSProperties}><i /></span>
        {label && <span className="k-map__label">{t("kit.km", { n: radiusKm })}</span>}
      </div>
      {showChips && onChange && (
        <Chips label={t("kit.mapAria")} value={[String(radiusKm)]} onChange={(v) => onChange(Number(v[0]))}
          options={options.map((n) => ({ value: String(n), label: t("kit.km", { n }) }))} />
      )}
    </div>
  );
}
