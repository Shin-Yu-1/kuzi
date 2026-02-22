const ACCESS_TOKEN_KEY = 'kuzi:accessToken';

type LoginResponse = {
  accessToken: string;
};

type MeResponse = {
  userId: string;
};

type ErrorResponse = {
  message?: string;
};

const getErrorMessage = async (response: Response, fallback: string) => {
  try {
    const payload = (await response.json()) as ErrorResponse;
    return payload.message || fallback;
  } catch {
    return fallback;
  }
};

export const authStorage = {
  getToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },
  setToken(token: string) {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  },
  clearToken() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  },
};

export const login = async (userId: string, password: string): Promise<string> => {
  const response = await fetch('/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ userId, password }),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, '로그인에 실패했습니다.'));
  }

  const payload = (await response.json()) as LoginResponse;
  if (!payload.accessToken) {
    throw new Error('로그인 토큰을 받지 못했습니다.');
  }

  return payload.accessToken;
};

export const getMe = async (token: string): Promise<MeResponse> => {
  const response = await fetch('/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, '사용자 정보를 불러오지 못했습니다.'));
  }

  return (await response.json()) as MeResponse;
};

export const logout = async (token: string): Promise<void> => {
  const response = await fetch('/auth/logout', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response, '로그아웃에 실패했습니다.'));
  }
};
