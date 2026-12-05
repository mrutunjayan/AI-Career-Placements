import SectionPage from "../../components/SectionPage";

export default function ManageJobs() {
  return (
    <SectionPage
      title="Manage Jobs"
      subtitle="Review and update your published job listings."
      items={[
        "Frontend Developer · Active",
        "Backend Developer · Draft",
        "MERN Stack Intern · Active"
      ]}
    />
  );
}