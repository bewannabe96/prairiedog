import Image from "next/image";
import Link from "next/link";
import {Button} from "@/components/ui/button";
import {LayoutDashboard, LogOut} from "lucide-react";
import {getUser, signOut} from "@/lib/auth";

export async function Header() {
  const user = await getUser();

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/logo.png"
            alt="PrairieDog logo"
            width={28}
            height={28}
            className="rounded-md"
          />
          <span className="text-base font-semibold tracking-tight">
            PrairieDog
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard">
                  <LayoutDashboard className="size-4"/>
                  Dashboard
                </Link>
              </Button>
              <form action={signOut}>
                <Button variant="ghost" size="sm" type="submit">
                  <LogOut className="size-4"/>
                  Sign Out
                </Button>
              </form>
            </>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
