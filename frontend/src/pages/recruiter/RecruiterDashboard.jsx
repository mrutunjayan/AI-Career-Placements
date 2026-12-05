import SectionPage from "../../components/SectionPage";

export default function RecruiterDashboard() {
  return (
    <SectionPage
      title="Recruiter Dashboard"
      subtitle="Manage your hiring activity and candidates."
      stats={[
        ["Active jobs", "06", "2 added this month"],
        ["Applicants", "124", "+18% this month"],
        ["Shortlisted", "18", "Across all roles"],
        ["Interviews", "09", "Upcoming"]
      ]}
      items={[
        "Review new applicants",
        "Publish your next job opening",
        "Check upcoming interviews"
      ]}
    />
  );
}