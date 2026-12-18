import type { FirebaseApp } from 'firebase/app';
import type { Firestore } from 'firebase/firestore';
import type { Analytics } from 'firebase/analytics';

export declare const isFirebaseConfigured: boolean;
export declare const db: Firestore | null;
export declare function initFirebaseAnalytics(): Promise<Analytics | null>;
export declare function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): Promise<void>;
declare const app: FirebaseApp | null;
export default app;
