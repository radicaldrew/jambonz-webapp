import { ApiError, toApiError, displayMessage, DEFAULT_MESSAGE } from './errors';

const axiosErrorWith = ({ status, msg, message = 'Request failed' }) => {
  const err = new Error(message);
  err.response = {
    status,
    data: msg === undefined ? {} : { msg },
  };
  return err;
};

describe('ApiError', () => {
  it('reports 401 as unauthorized', () => {
    expect(new ApiError('nope', { status: 401 }).isUnauthorized).toBe(true);
    expect(new ApiError('nope', { status: 403 }).isUnauthorized).toBe(false);
  });

  it('treats 4xx as a client error and 5xx as not', () => {
    expect(new ApiError('nope', { status: 400 }).isClientError).toBe(true);
    expect(new ApiError('nope', { status: 499 }).isClientError).toBe(true);
    expect(new ApiError('nope', { status: 500 }).isClientError).toBe(false);
  });

  it('falls back to a default message', () => {
    expect(new ApiError().message).toBe(DEFAULT_MESSAGE);
  });
});

describe('toApiError', () => {
  it('prefers the server message and records the status', () => {
    const apiError = toApiError(axiosErrorWith({ status: 422, msg: 'sip_realm is taken' }));

    expect(apiError).toBeInstanceOf(ApiError);
    expect(apiError.status).toBe(422);
    expect(apiError.message).toBe('sip_realm is taken');
    expect(apiError.serverMessage).toBe('sip_realm is taken');
  });

  it('falls back to the axios message when the server sent none', () => {
    const apiError = toApiError(axiosErrorWith({ status: 500, message: 'Network Error' }));

    expect(apiError.message).toBe('Network Error');
    expect(apiError.serverMessage).toBeUndefined();
  });

  it('handles an error with no response at all', () => {
    const apiError = toApiError(new Error('Network Error'));

    expect(apiError.status).toBeUndefined();
    expect(apiError.message).toBe('Network Error');
  });

  it('passes an ApiError straight through', () => {
    const original = new ApiError('already wrapped', { status: 404 });
    expect(toApiError(original)).toBe(original);
  });
});

describe('displayMessage', () => {
  it('lets a server message win over the caller fallback', () => {
    const err = toApiError(axiosErrorWith({ status: 400, msg: 'that number is in use' }));
    expect(displayMessage(err, 'Unable to save')).toBe('that number is in use');
  });

  it('still lets a server message win when preferFallback is set', () => {
    const err = toApiError(axiosErrorWith({ status: 400, msg: 'that number is in use' }));
    expect(displayMessage(err, 'Unable to save', { preferFallback: true }))
      .toBe('that number is in use');
  });

  it('prefers the fallback over the axios message when asked', () => {
    const err = toApiError(axiosErrorWith({ status: 404, message: 'Request failed' }));

    expect(displayMessage(err, 'That speech service does not exist'))
      .toBe('Request failed');
    expect(displayMessage(err, 'That speech service does not exist', { preferFallback: true }))
      .toBe('That speech service does not exist');
  });

  it('accepts a raw axios error', () => {
    expect(displayMessage(axiosErrorWith({ status: 400, msg: 'bad input' })))
      .toBe('bad input');
  });
});
