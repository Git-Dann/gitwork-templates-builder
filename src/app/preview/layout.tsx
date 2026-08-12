/**
 * No site chrome. The pages under here are dressed as other people's sites, so
 * the Launch Kit header and footer stay behind in the (site) route group — this
 * layout exists only to provide the #main landmark the skip link points at.
 */
export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return <main id="main">{children}</main>;
}
