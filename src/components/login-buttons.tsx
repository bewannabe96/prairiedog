"use client";

import {Card, CardContent} from "@/components/ui/card";
import {Button} from "@/components/ui/button";
import {Separator} from "@/components/ui/separator";
import {GitHubIcon, GoogleIcon, XIcon} from "@/components/icons";
import {createClient} from "@/lib/supabase/client";
import type {OAuthProvider} from "@/lib/auth";
import {useCallback} from "react";

const providers = [
  {id: "github" as OAuthProvider, label: "Continue with GitHub", icon: GitHubIcon},
  {id: "google" as OAuthProvider, label: "Continue with Google", icon: GoogleIcon},
  // {id: "x" as OAuthProvider, label: "Continue with X", icon: XIcon},
] as const;

export function LoginButtons({redirectTo}: { redirectTo: string }) {
  const handleLogin = useCallback((provider: OAuthProvider) => {
    const supabase = createClient();
    const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`;
    supabase.auth.signInWithOAuth({provider, options: {redirectTo: callbackUrl},}).then();
  }, [])

  return (
    <Card className="w-full max-w-sm">
      <CardContent className="flex flex-col gap-4 p-6">
        {/*<div className="flex items-center gap-3">*/}
        {/*  <Separator className="flex-1"/>*/}
        {/*  <span className="text-xs text-muted-foreground">Continue with</span>*/}
        {/*  <Separator className="flex-1"/>*/}
        {/*</div>*/}
        <div className="flex flex-col gap-2">
          {providers.map(({id, label, icon: Icon}) => (
            <Button
              key={id}
              variant="outline"
              size="lg"
              className="w-full justify-start gap-3"
              onClick={() => handleLogin(id)}
            >
              <Icon className="size-5"/>
              {label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
