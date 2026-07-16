const SUDAPASS_BASE_URL = process.env.SUDAPASS_BASE_URL;
const SUDAPASS_CLIENT_ID = process.env.SUDAPASS_CLIENT_ID || "";

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  id_token?: string;
  scope?: string;
}

let refreshPromise: Promise<TokenResponse> | null = null;

export async function refreshAccessToken(
  refreshToken: string
): Promise<TokenResponse> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = _doRefresh(refreshToken);

  try {
    const result = await refreshPromise;
    return result;
  } finally {
    refreshPromise = null;
  }
}

async function _doRefresh(refreshToken: string): Promise<TokenResponse> {
  const response = await fetch(`${SUDAPASS_BASE_URL}/oauth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: SUDAPASS_CLIENT_ID,
    }),
  });

  if (!response.ok) {
    throw new Error("RefreshTokenError");
  }

  return response.json();
}

export async function revokeToken(
  token: string,
  tokenTypeHint: "access_token" | "refresh_token" = "refresh_token"
): Promise<void> {
  try {
    const response = await fetch(
      `${SUDAPASS_BASE_URL}/oauth/token/revocation`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          token,
          client_id: SUDAPASS_CLIENT_ID,
          token_type_hint: tokenTypeHint,
        }),
      }
    );
    if (!response.ok) {
      console.error("[SUDAPASS] Token revocation failed");
    }
  } catch (error) {
    console.error("[SUDAPASS] Error revoking token:", error);
  }
}
