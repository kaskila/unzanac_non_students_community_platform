import { PageSkeleton } from "@/components/admin/skeleton";

// Shown while an admin page loads. Sections with pages of their own (such as announcements/[id])
// re-export this file, because Next.js only shows the fallback of the level that changes.
export default function Loading() {
  return <PageSkeleton />;
}
