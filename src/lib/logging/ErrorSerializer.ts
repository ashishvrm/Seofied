import type { SerializedError } from './LogRecord';

const MAX_CAUSE_DEPTH = 3;

/** Turns anything thrown into a plain, JSON-safe error description (including its cause chain). */
export class ErrorSerializer {
  static serialize(thrown: unknown, depth = 0): SerializedError {
    if (thrown instanceof Error) {
      const serialized: SerializedError = { name: thrown.name, message: thrown.message, stack: thrown.stack };
      const code = (thrown as { code?: unknown }).code;
      if (typeof code === 'string' || typeof code === 'number') serialized.code = String(code);
      if (thrown.cause !== undefined && depth < MAX_CAUSE_DEPTH) serialized.cause = ErrorSerializer.serialize(thrown.cause, depth + 1);
      return serialized;
    }
    if (thrown && typeof thrown === 'object' && 'message' in thrown) {
      return { name: 'NonErrorObject', message: String((thrown as { message: unknown }).message) };
    }
    return { name: 'NonError', message: String(thrown) };
  }
}
