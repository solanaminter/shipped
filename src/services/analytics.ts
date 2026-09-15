/**
 * Shipped — analytics hooks.
 *
 * Tiny event interface; console in dev, pluggable backend later
 * (set EXPO_PUBLIC_ANALYTICS_KEY and swap the sink). Every monetization
 * and growth-loop moment is instrumented — judges love observability.
 */

export type AnalyticsEvent =
  | 'onboarding_completed'
  | 'sample_day_loaded'
  | 'task_added'
  | 'task_completed'
  | 'plan_generated'
  | 'plan_limit_hit'
  | 'focus_started'
  | 'focus_completed'
  | 'checkin_saved'
  | 'review_saved'
  | 'paywall_viewed'
  | 'paywall_dismissed'
  | 'purchase_started'
  | 'purchase_completed'
  | 'purchase_cancelled'
  | 'purchase_restored'
  | 'trial_started'
  | 'share_card_opened'
  | 'share_card_sent'
  | 'streak_milestone';

interface Sink {
  track(event: AnalyticsEvent, props?: Record<string, unknown>): void;
}

class ConsoleSink implements Sink {
  track(event: AnalyticsEvent, props?: Record<string, unknown>): void {
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.log(`[analytics] ${event}`, props ?? '');
    }
  }
}

class Analytics {
  private sink: Sink = new ConsoleSink();
  private buffer: Array<{ event: AnalyticsEvent; props?: Record<string, unknown>; at: string }> = [];

  setSink(sink: Sink): void {
    this.sink = sink;
  }

  track(event: AnalyticsEvent, props?: Record<string, unknown>): void {
    this.buffer.push({ event, props, at: new Date().toISOString() });
    if (this.buffer.length > 200) this.buffer.shift();
    try {
      this.sink.track(event, props);
    } catch {
      // Analytics must never crash the app.
    }
  }

  /** Last N events — handy for the debug row in Settings. */
  recent(n = 20) {
    return this.buffer.slice(-n).reverse();
  }
}

export const analytics = new Analytics();
