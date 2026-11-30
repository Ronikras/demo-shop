import type { ShippingErrors } from '../shared/types.js';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors?: ShippingErrors,
  ) {
    super(message);
  }
}
