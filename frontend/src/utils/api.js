export const apiFetch = async (path, options = {}) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL; // works both local & production
  const res = await fetch(`${backendUrl}${path}`, options);
  if (!res.ok) throw new Error(`API fetch failed: ${res.status}`);
  return res.json();
};
