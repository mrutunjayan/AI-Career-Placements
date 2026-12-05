import SectionPage from "../../components/SectionPage";

export default function ManageRecruiters() {
  return (
    <SectionPage
      title="Manage Recruiters"
      subtitle="Review recruiter accounts and approval requests."
      stats={[
        ["Total recruiters", "48", "Registered"],
        ["Pending approvals", "08", "Needs review"]
      ]}
      items={[
        "Pending recruiter approvals",
        "Approved recruiters",
        "Recruiter activity"
      ]}
    />
  );
}