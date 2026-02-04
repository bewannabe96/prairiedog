import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LayoutDashboard } from "lucide-react";

export function Header() {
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

        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard">
            <LayoutDashboard className="size-4" />
            Dashboard
          </Link>
        </Button>
      </div>
    </header>
  );
}
