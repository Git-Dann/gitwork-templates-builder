import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";

/**
 * Chrome for the Launch Kit site itself.
 *
 * It lives in a route group rather than the root layout because the demo-site
 * previews under /preview must not wear it: those pages pretend to be a client's
 * own site, and a Gitwork header above a fictional client's header would make
 * the whole illusion — and the point of the exercise — collapse.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
    </>
  );
}
