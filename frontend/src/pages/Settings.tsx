import Placeholder from "@/components/common/Placeholder";

export default function Settings() {
  return (
    <div className="page-header">
      <h1>Settings</h1>
      <Placeholder
        icon="☰"
        title="Settings are not wired up"
        description="Settings will manage user preferences, theme, notification preferences and (server-side) connection configuration. All credentials remain server-side; nothing secret is exposed to the frontend. No settings are persisted in Phase 1."
        planned={[
          "User preferences and theme",
          "Notification preferences",
          "Server-side connection configuration (admin only)",
        ]}
      />
    </div>
  );
}
