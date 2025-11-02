export const cleanupUserData = () => {
  // Clear auth related storage
  localStorage.removeItem("persist:root");
  localStorage.removeItem("redux-state");

  // Clear cookies
  document.cookie.split(";").forEach((c) => {
    document.cookie = c
      .replace(/^ +/, "")
      .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`);
  });

  // Clear any user specific data
  const keys = Object.keys(localStorage);

  keys.forEach((key) => {
    if (
      key.startsWith("project_") ||
      key.startsWith("user_") ||
      key.startsWith("new_user_") ||
      key.startsWith("auth_") ||
      key.startsWith("video_")
    ) {
      localStorage.removeItem(key);
    }
  });
};
