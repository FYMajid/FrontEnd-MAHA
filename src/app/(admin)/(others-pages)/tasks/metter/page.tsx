import MatterTaskPage from "@/components/tasks/MettersTask";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tugas Perkara | Maha Agency",
  description: "Kelola tugas yang terkait dengan perkara klien.",
};

export default function MatterTasksPage() {
  return <MatterTaskPage />;
}
