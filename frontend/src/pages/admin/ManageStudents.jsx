import SectionPage from "../../components/SectionPage";

export default function ManageStudents() {
  return (
    <SectionPage
      title="Manage Students"
      subtitle="Review student accounts and profile completion."
      stats={[
        ["Total students", "1,240", "Registered"],
        ["Active accounts", "1,180", "Currently active"]
      ]}
      items={["Student directory", "Profile completion", "Account status"]}
    />
  );
}