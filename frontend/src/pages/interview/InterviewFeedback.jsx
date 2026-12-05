import SectionPage from "../../components/SectionPage";

export default function InterviewFeedback() {
  return (
    <SectionPage
      title="Interview Feedback"
      subtitle="Review your performance and improvement areas."
      stats={[
        ["Overall score", "78/100", "Good performance"],
        ["Communication", "82/100", "Strong"],
        ["Technical knowledge", "74/100", "Needs practice"]
      ]}
      items={[
        "Explain your answers with practical examples",
        "Practice JavaScript fundamentals",
        "Improve the structure of behavioral answers"
      ]}
    />
  );
}