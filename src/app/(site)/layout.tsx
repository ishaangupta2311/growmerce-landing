import SiteShell from "./_components/SiteShell";

/* Every page of the site but Growsearch's, which has its own group (see
   src/app/(growsearch)/layout.tsx). */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
