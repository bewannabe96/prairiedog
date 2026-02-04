"use server";

import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";

export interface AppUser {
  id: string;
  name: string;
  email: string;
}

export type OAuthProvider = "github" | "google" | "x";

export async function getUser(): Promise<AppUser | null> {
  const supabase = await createClient();

  const {data: {user}} = await supabase.auth.getUser();

  if (!user) return null;

  return {
    id: user.id,
    name:
      user.user_metadata?.full_name ??
      user.user_metadata?.name ??
      user.user_metadata?.user_name ??
      user.email?.split("@")[0] ??
      "User",
    email: user.email ?? "",
  };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
