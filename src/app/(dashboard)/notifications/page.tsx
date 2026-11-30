import type { Metadata } from "next";
import PageHeader from "@/components/shell/PageHeader";
import ComingSoon from "@/components/shell/ComingSoon";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <>
      <PageHeader
        title="Notifications"
        description="Alerts sent when an incident opens or resolves."
      />
      <ComingSoon what="A log of every alert and its delivery status is on its way." />
    </>
  );
}
