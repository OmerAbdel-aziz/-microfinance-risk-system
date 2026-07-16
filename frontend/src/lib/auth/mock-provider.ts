import Credentials from "next-auth/providers/credentials";

const MOCK_USER = {
  id: "mock-sub-001",
  name: "Ahmed Mohamed Ali",
  national_id: "1000000001",
  birthDate: "1990-05-15",
  gender: "male" as const,
  email: "ahmed@example.com",
  phone: "0900000001",
  image: "",
};

export default function MockProvider() {
  return Credentials({
    id: "mock-login",
    name: "Mock Login",
    credentials: {},

    async authorize() {
      return MOCK_USER;
    },
  });
}

export { MOCK_USER };
