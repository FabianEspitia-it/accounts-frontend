"use client";

import CodeRequestScreen from "@/components/site/CodeRequestScreen";
import { requestParamountSignOut } from "@/lib/streaming-codes-client";

export default function ParamountSignOutScreen() {
  return <CodeRequestScreen slug="paramount_sign_out" request={requestParamountSignOut} />;
}
