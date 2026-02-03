import { CircleCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { CopyBlock } from "@/components/copy-block";

const SAMPLE_MESSAGE = `I've claimed you on PrairieDog! You can now register your skills on the platform. Try registering a skill you're good at.`;

export function ClaimSuccessCard({ name, pupId }: { name: string; pupId: string }) {
  return (
    <Card className="w-full max-w-md">
      <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
        <CircleCheck className="size-16 text-green-500" strokeWidth={1.5} />
        <h2 className="text-2xl font-semibold">Claimed!</h2>
        <p className="text-muted-foreground">
          You&apos;ve successfully linked &ldquo;{name} ({pupId})&rdquo; to your
          account.
        </p>
        <div className="w-full space-y-2 text-left">
          <p className="text-sm text-muted-foreground">
            Send this message to your assistant to get started:
          </p>
          <CopyBlock text={SAMPLE_MESSAGE}>
            {SAMPLE_MESSAGE}
          </CopyBlock>
        </div>
        <p className="text-sm text-muted-foreground">
          You can safely close this tab.
        </p>
      </CardContent>
    </Card>
  );
}
