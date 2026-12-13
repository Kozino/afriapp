import { create } from 'zustand';

/**
 * Cross-platform dialogs and toasts.
 * React Native's Alert does nothing on the web build, so every confirmation
 * in the app goes through this store and <FeedbackHost />, which render the
 * same modal on iOS, Android and web.
 */

export interface DialogAction {
  label: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

export interface DialogOptions {
  title: string;
  message?: string;
  icon?: 'success' | 'warning' | 'danger' | 'info';
  actions?: DialogAction[];
}

export type ToastTone = 'success' | 'error' | 'info';

interface FeedbackState {
  dialog: DialogOptions | null;
  toast: { id: number; message: string; tone: ToastTone } | null;
  showDialog: (d: DialogOptions) => void;
  hideDialog: () => void;
  showToast: (message: string, tone?: ToastTone) => void;
  hideToast: () => void;
}

export const useFeedbackStore = create<FeedbackState>((set) => ({
  dialog: null,
  toast: null,
  showDialog: (dialog) => set({ dialog }),
  hideDialog: () => set({ dialog: null }),
  showToast: (message, tone = 'success') => set({ toast: { id: Date.now(), message, tone } }),
  hideToast: () => set({ toast: null }),
}));

/** Imperative helpers usable from anywhere (event handlers, store actions). */
export const dialog = (d: DialogOptions) => useFeedbackStore.getState().showDialog(d);
export const toast = (message: string, tone?: ToastTone) => useFeedbackStore.getState().showToast(message, tone);

export const confirm = (opts: {
  title: string;
  message?: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}) =>
  dialog({
    title: opts.title,
    message: opts.message,
    icon: opts.destructive ? 'danger' : 'info',
    actions: [
      { label: opts.cancelLabel ?? 'Cancel', style: 'cancel' },
      { label: opts.confirmLabel, style: opts.destructive ? 'destructive' : 'default', onPress: opts.onConfirm },
    ],
  });
