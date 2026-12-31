const DEVICE_KEY = 'admin_device_token';

export const getDeviceToken = () => {
  try {
    let token = localStorage.getItem(DEVICE_KEY);
    if (!token) {
      token = 'dev-' + Date.now() + '-' + Math.random().toString(36).substr(2, 16);
      localStorage.setItem(DEVICE_KEY, token);
    }
    return token;
  } catch {
    return 'dev-fallback-' + Math.random().toString(36).substr(2, 12);
  }
};
