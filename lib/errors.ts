export class AuthorizationError extends Error {
  status = 403;
  code = "FORBIDDEN";

  constructor(message = "You do not have permission to perform this action.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export class NotFoundError extends Error {
  status = 404;
  code = "NOT_FOUND";

  constructor(message = "The requested resource was not found.") {
    super(message);
    this.name = "NotFoundError";
  }
}

export class AuthenticationError extends Error {
  status = 401;
  code = "UNAUTHORIZED";

  constructor(message = "Please sign in to continue.") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export type PublicApiError = { error: { code: string; message: string; requestId: string } };
