import { useAccessStore } from '@vben/stores';

export function getAuthorization(token: null | string = null): string {
  const accessStore = useAccessStore();
  const isToken = token ?? accessStore.accessToken;
  return isToken ? `Bearer ${isToken}` : 'Bearer';
}
