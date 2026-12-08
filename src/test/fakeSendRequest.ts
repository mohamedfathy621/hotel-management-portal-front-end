import type { HttpMethod, ISendRequest } from "../Logic/interfaces/ISendRequests";

export interface RecordedCall {
  method: HttpMethod;
  url: string;
  body?: unknown;
}

/** ISendRequest double: records every call and answers with a queued (or default) envelope. */
export class FakeSendRequest implements ISendRequest {
  calls: RecordedCall[] = [];
  private responses: unknown[] = [];

  /** Queue the next response body (the back-end envelope). */
  respond(body: unknown) {
    this.responses.push(body);
    return this;
  }

  get last(): RecordedCall {
    return this.calls[this.calls.length - 1];
  }

  async sendRestAPIRequest<T>(method: HttpMethod, url: string, body?: unknown) {
    this.calls.push({ method, url, body });
    const data = (this.responses.shift() ?? { success: true, data: {} }) as T;
    return { status: 200, data };
  }
}
