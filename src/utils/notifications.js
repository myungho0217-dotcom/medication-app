export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.warn('이 브라우저는 알림을 지원하지 않습니다.');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
};

export const sendNotification = (title, options = {}) => {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return null;
  }

  try {
    // Check if service worker controls the page (better for mobile)
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then((registration) => {
        registration.showNotification(title, {
          icon: '/vite.svg',
          badge: '/vite.svg',
          vibrate: [200, 100, 200, 100, 200, 100, 400],
          requireInteraction: true,
          ...options
        });
      });
    } else {
      // Fallback to standard web notification
      const notification = new Notification(title, {
        icon: '/vite.svg',
        requireInteraction: true,
        ...options
      });
      return notification;
    }
  } catch (error) {
    console.error('Notification failed:', error);
    return null;
  }
};
