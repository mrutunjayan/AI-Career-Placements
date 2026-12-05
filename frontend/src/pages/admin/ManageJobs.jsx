import SectionPage from "../../components/SectionPage";

export default function ManageJobs() {
  return (
    <SectionPage
      title="Manage Jobs"
      subtitle="Monitor published jobs across the platform."
      stats={[
        ["Published jobs", "96", "Active listings"],
        ["Pending review", "05", "Needs attention"]
      ]}
      items={[
        "Recently published jobs",
        "Reported listings",
        "Expired jobs"
      ]}
    />
  );
}