"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const MOCK_AUTH_COOKIE = "mock_auth_user";

export interface MockUser {
  id: string;
  name: string;
  provider: string;
}

export async function getMockUser(): Promise<MockUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(MOCK_AUTH_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as MockUser;
  } catch {
    return null;
  }
}

export async function mockLogin(provider: string, redirectUrl: string) {
  const user: MockUser = {
    id: "mock-user-001",
    name: "Mock User",
    provider,
  };

  const cookieStore = await cookies();
  cookieStore.set(MOCK_AUTH_COOKIE, JSON.stringify(user), {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24,
  });

  redirect(redirectUrl);
}
