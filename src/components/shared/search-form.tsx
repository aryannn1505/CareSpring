import Link from "next/link";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";

// A plain HTML form with method GET: submitting it reloads the page with ?q=...
// in the URL, and the server page reads that value. No JavaScript needed!
export function SearchForm({
  defaultValue,
  placeholder,
  clearHref,
}: {
  defaultValue: string;
  placeholder: string;
  clearHref: string;
}) {
  return (
    <form method="get" className="flex w-full max-w-md items-center gap-2">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          name="q"
          defaultValue={defaultValue}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm placeholder:text-ink-muted focus-visible:border-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30"
        />
      </div>
      <Button type="submit" variant="secondary">
        Search
      </Button>
      {defaultValue && (
        <Button asChild variant="ghost" size="icon" aria-label="Clear search">
          <Link href={clearHref}>
            <X className="h-4 w-4" />
          </Link>
        </Button>
      )}
    </form>
  );
}
