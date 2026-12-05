import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import SectionPage from "../../components/SectionPage";

const data = [
  { month: "Jan", offers: 24 },
  { month: "Feb", offers: 38 },
  { month: "Mar", offers: 32 },
  { month: "Apr", offers: 54 },
  { month: "May", offers: 47 },
  { month: "Jun", offers: 68 }
];

export default function PlacementAnalytics() {
  return (
    <SectionPage
      title="Placement Analytics"
      subtitle="Understand hiring activity and placement outcomes."
      stats={[
        ["Placement rate", "68%", "+5% this quarter"],
        ["Companies visited", "32", "+4 this semester"],
        ["Offers received", "286", "+21% this semester"]
      ]}
    >
      <div className="surface mt-7 p-5 sm:p-7">
        <h2 className="font-bold">Monthly placement offers</h2>

        <div className="mt-6 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="offers" fill="#4f46e5" radius={[7, 7, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </SectionPage>
  );
}