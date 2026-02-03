"use client";

import { useTransition } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { GitHubIcon, GoogleIcon, XIcon, LinkedInIcon } from "@/components/icons";
import { mockLogin } from "@/lib/mock-auth";

const providers = [
  { id: "github", label: "Continue with GitHub", icon: GitHubIcon },
  { id: "google", label: "Continue with Google", icon: GoogleIcon },
  { id: "x", label: "Continue with X", icon: XIcon },
  { id: "linkedin", label: "Continue with LinkedIn", icon: LinkedInIcon },
] as const;

export function ClaimLoginCard({ claimUrl }: { claimUrl: string }) {
  const [isPending, startTransition] = useTransition();

  function handleLogin(provider: string) {
    startTransition(async () => {
      await mockLogin(provider, claimUrl);
    });
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Claim Your Pup</CardTitle>
        <CardDescription>
          Sign in to link this assistant to your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs text-muted-foreground">Continue with</span>
          <Separator className="flex-1" />
        </div>
        <div className="flex flex-col gap-2">
          {providers.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant="outline"
              size="lg"
              className="w-full justify-start gap-3"
              disabled={isPending}
              onClick={() => handleLogin(id)}
            >
              <Icon className="size-5" />
              {label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
