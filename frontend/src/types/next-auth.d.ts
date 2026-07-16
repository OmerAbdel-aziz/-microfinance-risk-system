import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      sub?: string;
      nationality_no?: string;
      name?: string;
      birthDate?: string;
      gender?: string;
      email?: string;
      phone?: string;
      photo?: string;
      access_token?: string;
    };
    error?: "RefreshTokenError";
  }

  interface User {
    sub?: string;
    national_id?: string;
    name?: string;
    birthDate?: string;
    gender?: string;
    email?: string;
    phone?: string;
    image?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    sub?: string;
    nationality_no?: string;
    name?: string;
    birthDate?: string;
    gender?: string;
    email?: string;
    phone?: string;
    photo?: string;
    access_token?: string;
    refresh_token?: string;
    expires_at?: number;
    error?: "RefreshTokenError";
    refresh_retry_count?: number;
  }
}
