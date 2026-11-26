"use client";

import CodeRequestScreen from "@/components/site/CodeRequestScreen";
import { requestCrunchyrollPasswordReset } from "@/lib/streaming-codes-client";

export default function CrunchyrollPasswordResetScreen() {
  return (
    <CodeRequestScreen slug="crunchyroll_password_reset" request={requestCrunchyrollPasswordReset} />
  );
}
