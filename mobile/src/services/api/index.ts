import { config } from '@/constants/config';
import { httpApi } from './httpApi';
import { mockApi } from './mockApi';
import type { AfriSendApi } from './types';

/** The single API instance the app uses. Mock by default (see constants/config). */
export const api: AfriSendApi = config.apiMode === 'http' ? httpApi : mockApi;

export type * from './types';
