import { apiRequest } from './client';

export type ConsumeGrantResponse = {
  ok: true;
};

export const consumeGrant = async (kujiGrantToken: string): Promise<ConsumeGrantResponse> => {
  const payload = await apiRequest<{ ok: boolean; message?: string }>('/kuji/consume-grant', {
    method: 'POST',
    body: { kujiGrantToken },
  });

  if (!payload.ok) {
    throw new Error(payload.message || '쿠지 이용 권한 확인에 실패했습니다.');
  }

  return { ok: true };
};
