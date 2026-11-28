// Verify package (builder: verify). Identity, device check, recitation, profile preview, submit.
// Each screen lives in its own file; the export names are the ones the registry (./index.ts) uses.
import "./verify.css";
export { Identity } from "./identity";
export { DeviceCheck } from "./device";
export { Recite } from "./recite";
export { ProfilePreview, Submit } from "./review";
