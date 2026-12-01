export async function registerNotificationWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    return await navigator.serviceWorker.register('/sw.js');
  } catch {
    return null;
  }
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestPushPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  const result = await Notification.requestPermission();
  if (result === 'granted') {
    await registerNotificationWorker();
  }
  return result;
}

export async function dispatchLocalPushNotification(
  title: string,
  body: string,
  tag?: string
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }
  if (Notification.permission !== 'granted') {
    return false;
  }

  try {
    const reg = await registerNotificationWorker();
    if (reg && 'showNotification' in reg) {
      await reg.showNotification(title, {
        body,
        tag: tag || 'vespera-natal-lembrete',
        badge: '/src/assets/images/hero_christmas_eve_1796099857343.jpg',
        icon: '/src/assets/images/hero_christmas_eve_1796099857343.jpg',
      });
      return true;
    }
    new Notification(title, { body, tag: tag || 'vespera-natal-lembrete' });
    return true;
  } catch {
    try {
      new Notification(title, { body });
      return true;
    } catch {
      return false;
    }
  }
}

export function daysUntilDeadline(deadlineDate: string): number {
  const [y, m, d] = deadlineDate.split('-').map(Number);
  if (!y || !m || !d) return 999;
  const target = new Date(y, m - 1, d, 23, 59, 59);
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}
