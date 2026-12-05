import SectionPage from "../../components/SectionPage";

export default function InterviewHistory() {
  return (
    <SectionPage
      title="Interview History"
      subtitle="Review your previous mock interview sessions."
      items={[
        "MERN Stack Developer · Technical",
        "Frontend Developer · HR",
        "JavaScript Developer · Technical"
      ]}
    />
  );
}