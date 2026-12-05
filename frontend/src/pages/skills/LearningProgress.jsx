import SectionPage from "../../components/SectionPage";

export default function LearningProgress() {
  return (
    <SectionPage
      title="Learning Progress"
      subtitle="Track your completed milestones and learning consistency."
      stats={[
        ["Milestones completed", "08", "Out of 14"],
        ["Weekly learning", "6.5 hrs", "Target: 8 hours"],
        ["Current streak", "05 days", "Consistency matters"]
      ]}
      items={[
        "Complete React fundamentals",
        "Build a REST API project",
        "Practice DSA basics"
      ]}
    />
  );
}