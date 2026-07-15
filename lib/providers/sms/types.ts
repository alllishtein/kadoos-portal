export interface SendSmsParams {
  to: string;
  message: string;
}

export interface SmsProvider {
  readonly name: string;
  send(params: SendSmsParams): Promise<void>;
}
