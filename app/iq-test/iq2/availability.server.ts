import "server-only";
import { hasApprovedCalibration } from "./scoring.server";
export const iq2PublicEnabled=()=>process.env.IQ2_LAUNCH_APPROVED==="true"&&hasApprovedCalibration();
export const iq2PreviewEnabled=()=>process.env.NODE_ENV!=="production"||process.env.VERCEL_ENV==="preview"&&process.env.IQ2_PREVIEW_ENABLED==="true";
