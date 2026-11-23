"use client";

import CodeRequestScreen from "@/components/site/CodeRequestScreen";
import { requestMicrosoftOneTimeCode } from "@/lib/streaming-codes-client";

export default function MicrosoftOneTimeCodeScreen() {
  return <CodeRequestScreen slug="microsoft_one_time_code" request={requestMicrosoftOneTimeCode} />;
}
