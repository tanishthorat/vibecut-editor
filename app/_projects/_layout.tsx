import { InsufficientCreditsModal } from "@/components/modals/InsufficientCreditsModal";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <InsufficientCreditsModal />
      {children}
    </>
  );
}
