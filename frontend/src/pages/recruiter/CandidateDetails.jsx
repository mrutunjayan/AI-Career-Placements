import SectionPage from "../../components/SectionPage";

export default function CandidateDetails() {
  return (
    <SectionPage
      title="Candidate Details"
      subtitle="Review candidate skills, experience, and application details."
      items={["Candidate profile", "Education and experience", "Technical skills"]}
    />
  );
}