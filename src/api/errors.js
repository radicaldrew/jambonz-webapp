//=============================================================================
// API errors
//
// Every rejection that leaves the api layer is an ApiError, so callers can ask
// `err.status` / `err.isUnauthorized` instead of digging through
// `err.response.data.msg` at each call site.
//=============================================================================

const DEFAULT_MESSAGE = 'Something went wrong, please try again.';

export class ApiError extends Error {
  constructor(message, { status, data, serverMessage, cause } = {}) {
    super(message || DEFAULT_MESSAGE);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
    // The `msg` the API itself sent, if any. Kept separate from `message` so
    // callers can tell a server-authored message from an axios/network one.
    this.serverMessage = serverMessage;
    this.cause = cause;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  // 400 --> one or both fields are empty
  // 403 --> username or password are incorrect
  get isClientError() {
    return this.status >= 400 && this.status < 500;
  }
}

const serverMessageOf = err => (
  err.response && err.response.data && err.response.data.msg
);

export const toApiError = err => {
  if (err instanceof ApiError) {
    return err;
  }
  const serverMessage = serverMessageOf(err);
  return new ApiError(serverMessage || err.message, {
    status: err.response && err.response.status,
    data: err.response && err.response.data,
    serverMessage,
    cause: err,
  });
};

//-----------------------------------------------------------------------------
// Message for display.
//
// Precedence matches the behavior the components had before the api layer:
// a server-authored message always wins, then the caller's fallback if it
// asked to be preferred, then whatever axios said, then the fallback.
//-----------------------------------------------------------------------------
export const displayMessage = (err, fallback, { preferFallback = false } = {}) => {
  const apiError = err instanceof ApiError ? err : toApiError(err);
  return apiError.serverMessage
    || (preferFallback && fallback)
    || apiError.message
    || fallback
    || DEFAULT_MESSAGE;
};

export { DEFAULT_MESSAGE };
