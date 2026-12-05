import SectionPage from "../../components/SectionPage";

export default function AdminDashboard() {
  return (
    <SectionPage
      title="Admin Dashboard"
      subtitle="Monitor platform activity and placement performance."
      stats={[
        ["Registered students", "1,240", "+12% this month"],
        ["Recruiters", "48", "8 pending approval"],
        ["Active jobs", "96", "Across 32 companies"],
        ["Applications", "3,820", "+16% this month"]
      ]}
      items={[
        "Review recruiter approvals",
        "Monitor active placement drives",
        "View placement analytics"
      ]}
    />
  );
}