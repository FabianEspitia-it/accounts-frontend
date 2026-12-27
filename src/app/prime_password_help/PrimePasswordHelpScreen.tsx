"use client";

import CodeRequestScreen from "@/components/site/CodeRequestScreen";
import { requestPrimePasswordHelp } from "@/lib/streaming-codes-client";

export default function PrimePasswordHelpScreen() {
  return <CodeRequestScreen slug="prime_password_help" request={requestPrimePasswordHelp} />;
}
