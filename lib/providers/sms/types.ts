export interface SendSmsParams {
  to: string;
  body: string;
}

export interface SendSmsResult {
  messageId?: string;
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
