import Placeholder from "@/components/common/Placeholder";

export default function Notifications() {
  return (
    <div className="page-header">
      <h1>Notifications</h1>
      <Placeholder
        icon="🔔"
        title="No notifications configured"
        description="The Notifications area will surface price, signal, risk and system alerts. No external delivery channels (email, push, webhook) are connected in Phase 1, and no alerts have fired, so this list is empty."
        planned={[
          "Price, signal and risk alerts",
          "System health alerts",
          "Delivery channels (later phase)",
        ]}
      />
    </div>
  );
}
