export class HttpError extends Error {
  statusCode: number;
  code: string;
  errors?: unknown;

  constructor(statusCode: number, message: string, code?: string, errors?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code ?? defaultErrorCode(statusCode);
    this.errors = errors;
  }
}

const defaultErrorCode = (statusCode: number) => {
  if (statusCode === 400) return "BAD_REQUEST";
  if (statusCode === 401) return "UNAUTHORIZED";
  if (statusCode === 403) return "FORBIDDEN";
  if (statusCode === 404) return "NOT_FOUND";
  if (statusCode === 409) return "CONFLICT";
  return "INTERNAL_SERVER_ERROR";
};
