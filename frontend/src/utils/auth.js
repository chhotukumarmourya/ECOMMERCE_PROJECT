const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

export const saveToken = (tokens) => {
  localStorage.setItem("access_token", tokens.access);
  localStorage.setItem("refresh_token", tokens.refresh);
};

export const getAccessToken = () => localStorage.getItem("access_token");

export const clearTokens = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};

const refreshAccessToken = async () => {
  const refresh = localStorage.getItem("refresh_token");
  if (!refresh) return false;

  const res = await fetch(`${BASEURL}/api/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  if (!res.ok) {
    if (res.status === 401) clearTokens();
    return false;
  }

  const data = await res.json();
  localStorage.setItem("access_token", data.access);
  return true;
};

export const authFetch = async (url, options = {}) => {
  const send = () => {
    const headers = { "Content-Type": "application/json", ...options.headers };
    const token = getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return fetch(url, { ...options, headers });
  };

  let res = await send();
  if (res.status === 401 && (await refreshAccessToken())) {
    res = await send();
  }
  return res;
};