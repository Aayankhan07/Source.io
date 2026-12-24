import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="px-4 sm:px-6 pb-12 w-full max-w-6xl mx-auto">
      <div className="space-y-10 pt-14 border-t border-border">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8">
          <div className="space-y-2.5 max-w-sm">
            <Link href="/" className="inline-block select-none hover:opacity-90 transition-opacity">
              <span className="font-display font-semibold text-xl">Source.io</span>
            </Link>
            <p className="text-sm leading-[20px] text-muted-foreground">
              Study from your own material, and see where it came from.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div>
              <span className="font-medium text-foreground block mb-2.5">Product</span>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="/#how-it-works" className="hover:text-foreground transition-colors">How it works</a></li>
                <li><a href="/#modes" className="hover:text-foreground transition-colors">Study tools</a></li>
                <li><a href="/#personas" className="hover:text-foreground transition-colors">Who it is for</a></li>
                <li><a href="/#comparison" className="hover:text-foreground transition-colors">Compare</a></li>
                <li><a href="/#pricing" className="hover:text-foreground transition-colors">Pricing</a></li>
                <li><a href="/#faq" className="hover:text-foreground transition-colors">Questions</a></li>
              </ul>
            </div>

            <div>
              <span className="font-medium text-foreground block mb-2.5">Resources</span>
              <ul className="space-y-2 text-muted-foreground">
                <li><Link href="/demo" className="hover:text-foreground transition-colors">Samples</Link></li>
                <li><Link href="/vs-notebooklm" className="hover:text-foreground transition-colors">Compared with NotebookLM</Link></li>
                <li><Link href="/pricing.md" className="hover:text-foreground transition-colors">Pricing (Markdown)</Link></li>
                <li><Link href="/llms.txt" className="hover:text-foreground transition-colors">llms.txt</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1 pt-3 sm:pt-0 border-t border-border sm:border-0">
              <span className="font-medium text-foreground block mb-2.5">Platform</span>
              <ul className="flex flex-wrap sm:flex-col gap-x-4 gap-y-2 text-muted-foreground">
                <li><Link href="/auth?mode=signin" className="hover:text-foreground transition-colors">Sign in</Link></li>
                <li><Link href="/auth?mode=signup" className="hover:text-foreground transition-colors">Create account</Link></li>
                <li><Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link></li>
                <li><Link href="/refunds" className="hover:text-foreground transition-colors">Refunds</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>We never sell your documents or train our own models on them.</span>
          </div>
          <div className="">
            &copy; {new Date().getFullYear()} Source.io
          </div>
        </div>
      </div>
    </footer>
  );
}
