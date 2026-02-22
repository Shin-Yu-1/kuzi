export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

type JsonRecord = Record<string, unknown>;

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
};

const parseJsonSafely = async (response: Response): Promise<JsonRecord | null> => {
  try {
    return (await response.json()) as JsonRecord;
  } catch {
    return null;
  }
};

export const apiRequest = async <T>(path: string, init: RequestOptions = {}): Promise<T> => {
  const { body, headers, ...rest } = init;

  const response = await fetch(path, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(headers ?? {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const payload = await parseJsonSafely(response);

  if (!response.ok) {
    if (response.status === 401) {
      window.dispatchEvent(
        new CustomEvent('auth:unauthorized', {
          detail: {
            path: window.location.pathname + window.location.search,
          },
        }),
      );
      throw new Error('UNAUTHORIZED');
    }

    const message =
      (payload?.message && typeof payload.message === 'string' ? payload.message : null) ?? '요청 처리에 실패했습니다.';
    const code = payload?.code && typeof payload.code === 'string' ? payload.code : undefined;
    throw new ApiClientError(message, response.status, code);
  }

  return payload as T;
};
