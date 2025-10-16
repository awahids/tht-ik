const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001/api/v1").replace(/\/$/, "");
const handleResponse = async (response) => {
    if (!response.ok) {
        const errorBody = await response.json().catch(() => undefined);
        const message = errorBody?.error?.message ?? `Request failed with status ${response.status}`;
        throw new Error(message);
    }
    return response.json();
};
export const fetchFolderTree = async () => {
    const response = await fetch(`${API_BASE}/folders/tree`, {
        headers: {
            Accept: "application/json"
        }
    });
    const payload = await handleResponse(response);
    return payload.data;
};
export const fetchFolderChildren = async (folderId) => {
    const response = await fetch(`${API_BASE}/folders/${folderId}/children`, {
        headers: {
            Accept: "application/json"
        }
    });
    const payload = await handleResponse(response);
    return payload.data;
};
