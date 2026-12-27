"use client";

import CodeRequestScreen from "@/components/site/CodeRequestScreen";
import { requestSpotifyPasswordReset } from "@/lib/streaming-codes-client";

export default function SpotifyPasswordResetScreen() {
  return <CodeRequestScreen slug="spotify_password_reset" request={requestSpotifyPasswordReset} />;
}
