import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <SearchX className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-bold">We couldn't find that record</h1>
      <p className="mt-1 text-sm text-ink-soft">It may have been deleted, or the link is incorrect.</p>
      <Button asChild className="mt-5">
        <Link href="/">Back to dashboard</Link>
      </Button>
    </div>
  );
}
