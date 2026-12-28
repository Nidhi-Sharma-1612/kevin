import OwnerLandingPage, { ownerMetadata } from "@/components/owner/OwnerLandingPage";

export const metadata = ownerMetadata("fr");

export default function Page() {
  return <OwnerLandingPage lang="fr" />;
}
