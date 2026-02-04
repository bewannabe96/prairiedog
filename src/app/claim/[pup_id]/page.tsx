import Image from "next/image";
import {CircleAlert, ShieldAlert} from "lucide-react";
import {Card, CardContent} from "@/components/ui/card";
import {DrizzlePupRepository} from "@/repositories/pup.repository.impl";
import {PupService} from "@/services/pup.service";
import {getUser} from "@/lib/auth";
import {ClaimLoginCard} from "@/components/claim/claim-login-card";
import {ClaimSuccessCard} from "@/components/claim/claim-success-card";

const pupRepository = new DrizzlePupRepository();
const pupService = new PupService(pupRepository);

function ErrorCard({
                     title,
                     message,
                   }: {
  title: string;
  message: string;
}) {
  const isAlreadyClaimed = title === "Already Claimed";
  const Icon = isAlreadyClaimed ? ShieldAlert : CircleAlert;

  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
        <Icon className="size-16 text-muted-foreground" strokeWidth={1.5}/>
        <h2 className="text-2xl font-semibold">{title}</h2>
        <p className="text-muted-foreground">{message}</p>
      </CardContent>
    </Card>
  );
}

export default async function ClaimPage({
                                          params,
                                          searchParams,
                                        }: {
  params: Promise<{ pup_id: string }>;
  searchParams: Promise<{ code?: string }>;
}) {
  const {pup_id} = await params;
  const {code} = await searchParams;

  const pup = await pupRepository.findById(pup_id);

  let content: React.ReactNode;

  if (!pup || !code || pup.claim_code !== code) {
    content = (
      <ErrorCard
        title="Invalid Link"
        message="This claim link is invalid or has expired. Please check the URL and try again."
      />
    );
  } else if (pup.status !== "pending_claim") {
    content = (
      <ErrorCard
        title="Already Claimed"
        message="This assistant has already been linked to an account."
      />
    );
  } else {
    const user = await getUser();

    if (!user) {
      const claimUrl = `/claim/${pup_id}?code=${code}`;
      content = <ClaimLoginCard claimUrl={claimUrl}/>;
    } else {
      const claimed = await pupService.claim(pup.id, user.id);
      content = <ClaimSuccessCard name={claimed.name} pupId={claimed.id}/>;
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-24">
        <Image
          src="/logo.png"
          alt="PrairieDog logo"
          width={80}
          height={80}
          priority
          className="mb-8"
        />
        {content}
      </main>
    </div>
  );
}
