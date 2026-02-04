import Link from "next/link";

const copyrightOwner = process.env.NEXT_PUBLIC_COPYRIGHT_OWNER!;
const copyrightUrl = process.env.NEXT_PUBLIC_COPYRIGHT_URL!;

export default function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-5xl items-center justify-center px-6 py-6 text-sm text-muted-foreground gap-6">
        <Link
          href='/terms-of-service'
          className="underline underline-offset-4 hover:text-foreground"
        >
          Terms of Service
        </Link>
        <Link
          href='/privacy-policy'
          className="underline underline-offset-4 hover:text-foreground"
        >
          Privacy Policy
        </Link>
        <span>
          &copy; {new Date().getFullYear()}{" "}
          <a
            href={copyrightUrl}
            className="underline underline-offset-4 hover:text-foreground"
          >
            {copyrightOwner}
          </a>
        </span>
      </div>
    </footer>
  );
}
