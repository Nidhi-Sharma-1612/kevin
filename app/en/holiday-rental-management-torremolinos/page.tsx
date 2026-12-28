import OwnerLandingPage, { ownerMetadata } from "@/components/owner/OwnerLandingPage";

export const metadata = ownerMetadata("en");

export default function Page() {
  return <OwnerLandingPage lang="en" />;
}
