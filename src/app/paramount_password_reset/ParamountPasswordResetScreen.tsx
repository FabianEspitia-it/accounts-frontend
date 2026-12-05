"use client";

import CodeRequestScreen from "@/components/site/CodeRequestScreen";
import { requestParamountPasswordReset } from "@/lib/streaming-codes-client";

export default function ParamountPasswordResetScreen() {
  return <CodeRequestScreen slug="paramount_password_reset" request={requestParamountPasswordReset} />;
}
