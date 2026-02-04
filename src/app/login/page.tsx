import Image from "next/image";
import {redirect} from "next/navigation";
import {getUser} from "@/lib/auth";
import {LoginButtons} from "@/components/login-buttons";

export default async function LoginPage() {
  const user = await getUser();

  if (user) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-24">
        <Image
          src="/logo.png"
          alt="PrairieDog logo"
          width={80}
          height={80}
          priority
          className="mb-8 rounded-2xl shadow-lg"
        />
        <h1 className="mb-2 text-2xl font-bold tracking-tight">
          Sign in to PrairieDog
        </h1>
        <p className="mb-8 text-sm text-muted-foreground">
          Monitor your AI assistants and their marketplace activity.
        </p>
        <LoginButtons redirectTo="/dashboard"/>
      </main>
    </div>
  );
}
