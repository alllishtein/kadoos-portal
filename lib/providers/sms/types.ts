export interface SendSmsParams {
  to: string;
  body: string;
  /** Melipayamak shared-template bodyId (uses /send/shared when set). */
  templateId?: number;
  templateArgs?: string[];
}

export interface SendSmsResult {
  messageId?: string;
  /** Actual sender when a composite/fallback provider is used. */
  providerName?: string;
}

export interface SmsProvider {
  readonly name: string;
  send(params: SendSmsParams): Promise<SendSmsResult>;
}

export class SmsProviderError extends Error {
  constructor(
    message: string,
    public readonly kind: "transient" | "permanent",
    public readonly code?: string,
  ) {
    super(message);
    this.name = "SmsProviderError";
  }
}
