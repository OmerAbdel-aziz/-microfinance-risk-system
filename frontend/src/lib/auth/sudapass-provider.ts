import type { OAuthConfig } from "next-auth/providers";

export interface SudapassProfile {
  sub: string;
  name: string;
  given_name?: string;
  family_name?: string;
  national_id?: string;
  national_number?: string;
  birthdate?: string;
  gender?: string;
  email?: string;
  email_verified?: boolean;
  phone_number?: string;
  phone_number_verified?: boolean;
  picture?: string;
}

const baseUrl = process.env.SUDAPASS_BASE_URL;
const clientId = process.env.SUDAPASS_CLIENT_ID;
const issuer = process.env.SUDAPASS_ISSUER;

export default function SudapassProvider<
  P extends SudapassProfile,
>(): OAuthConfig<P> {
  const configuredScope =
    "openid email profile national_id address passport phone";

  return {
    id: "sudapass",
    name: "SUDAPASS",
    type: "oidc",

    issuer,
    clientId,

    authorization: {
      url: `${baseUrl}/oauth/authorize`,
      params: {
        scope: configuredScope,
      },
    },

    token: { url: `${baseUrl}/oauth/token` },
    userinfo: { url: `${baseUrl}/oauth/me` },
    jwks_endpoint: `${baseUrl}/oauth/jwks`,

    idToken: true,
    checks: ["pkce", "state"],

    client: {
      token_endpoint_auth_method: "none",
    },

    profile(profile) {
      let pictureUrl = profile.picture;
      if (pictureUrl && !pictureUrl.startsWith("http")) {
        pictureUrl = `${baseUrl}${pictureUrl}`;
      }

      return {
        sub: profile.sub,
        name: profile.name,
        national_id: profile.national_id || profile.national_number,
        birthDate: profile.birthdate,
        gender:
          profile.gender === "M"
            ? "male"
            : profile.gender === "F"
              ? "female"
              : profile.gender,
        email: profile.email,
        phone: profile.phone_number,
        nationality: ((profile as Record<string, unknown>).nationality as string | undefined),
        image: pictureUrl,
      };
    },
  };
}
