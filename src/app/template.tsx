import ScrollMotion from "@/components/ui/ScrollMotion";

// A template remounts on navigation, so ScrollMotion scans each new page.
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <ScrollMotion />
    </>
  );
}
