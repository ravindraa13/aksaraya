import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function SubTestBarChart({ data }) {
  if (!data || data.length === 0) return null;

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="subTest" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Bar dataKey="avgScore" fill="#0f172a" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
