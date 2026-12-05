"use client";

import CodeRequestScreen from "@/components/site/CodeRequestScreen";
import { requestVixPasswordReset } from "@/lib/streaming-codes-client";

export default function VixPasswordResetScreen() {
  return <CodeRequestScreen slug="vix_password_reset" request={requestVixPasswordReset} />;
}
