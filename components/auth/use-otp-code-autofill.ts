"use client";

import { useEffect, type RefObject } from "react";

type OtpCredentialLike = Credential & { code?: string };

type OtpCredentialRequestOptions = CredentialRequestOptions & {
  otp?: { transport: Array<"sms"> };
};

/**
 * After OTP is sent: focus the code field and, on supporting mobile browsers,
 * request SMS autofill via the Web OTP API (`autocomplete="one-time-code"`
 * still covers iOS keyboard suggestions).
 */
export function useOtpCodeAutofill(
  enabled: boolean,
  inputRef: RefObject<HTMLInputElement | null>,
  onCode: (code: string) => void,
) {
  useEffect(() => {
    if (!enabled) return;

    const input = inputRef.current;
    if (!input) return;

    // rAF: wait until the otp_verify field is painted after phase switch.
    const focusId = window.requestAnimationFrame(() => {
      input.focus({ preventScroll: false });
      input.select();
    });

    let cancelled = false;
    const abort = new AbortController();

    async function tryWebOtp() {
      const creds = navigator.credentials;
      if (!creds || typeof creds.get !== "function") return;
      // Chrome Android Web OTP — strongest when SMS includes `@host #code`.
      try {
        const credential = (await creds.get({
          otp: { transport: ["sms"] },
          signal: abort.signal,
        } as OtpCredentialRequestOptions)) as OtpCredentialLike | null;
        if (cancelled || !credential?.code) return;
        const digits = credential.code.replace(/\D/g, "");
        if (digits) onCode(digits);
      } catch {
        // User dismisses prompt, unsupported, or abort — ignore.
      }
    }

    void tryWebOtp();

    return () => {
      cancelled = true;
      abort.abort();
      window.cancelAnimationFrame(focusId);
    };
  }, [enabled, inputRef, onCode]);
}
