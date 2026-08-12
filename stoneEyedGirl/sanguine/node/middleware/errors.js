// errors.js — typed application errors.
// To add a new error type: copy one line in the block below. Nothing else changes.

class AppError extends Error {
  constructor(message, statusCode = 500, code = "INTERNAL_ERROR") {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true; // true = we threw it deliberately with a safe message
    Error.captureStackTrace(this, this.constructor);
  }
}

// --- add/remove types freely; each is just (default message, status, code) ---
class BadRequestError extends AppError {
  constructor(m = "Bad request") {
    super(m, 400, "BAD_REQUEST");
  }
}
class UnauthorizedError extends AppError {
  constructor(m = "Invalid credentials") {
    super(m, 401, "UNAUTHORIZED");
  }
}
class ServerError extends AppError {
  constructor(m = "Invalid credentials") {
    super(m, 500, "SERVER_ERROR");
  }
}
class ForbiddenError extends AppError {
  constructor(m = "Forbidden") {
    super(m, 403, "FORBIDDEN");
  }
}
class NotFoundError extends AppError {
  constructor(m = "Not found") {
    super(m, 404, "NOT_FOUND");
  }
}
class ConflictError extends AppError {
  constructor(m = "Conflict") {
    super(m, 409, "CONFLICT");
  }
}
// e.g. next one you might add:
// class TooManyRequestsError extends AppError { constructor(m = "Too many requests") { super(m, 429, "TOO_MANY_REQUESTS"); } }

module.exports = {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ServerError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
};
