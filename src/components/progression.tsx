import {
  LineChart,
  ResponsiveContainer,
  Scatter,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Line,
} from "recharts";

const colors = [
  "var(--hunt-accent)",
  "var(--hunt-cat-web)",
  "var(--hunt-cat-pwn)",
  "var(--hunt-cat-osint)",
  "var(--hunt-cat-crypto)",
  "var(--hunt-cat-re)",
  "var(--hunt-cat-malware)",
  "var(--hunt-success)",
  "var(--hunt-danger)",
  "var(--hunt-accent-strong)",
  "var(--hunt-accent-light)",
  "#8a8a8a",
];

type ChartRow = Record<string, string | number>;

const progression = (props: { chartData: ChartRow[] }) => {
  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active: boolean;
    payload: { color?: string; name?: string; value?: string | number }[];
    label: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-hunt-border p-2 rounded shadow-sm">
          <p className="text-hunt-success font-medium">{`Time: ${label}`}</p>
          {payload.map((entry, index) => (
            // Swatch carries the series color (fine at any contrast, it's
            // decorative); the text itself stays a fixed on-paper ink color
            // since several palette entries (e.g. accent-light) are too
            // pale to read as text on this white tooltip.
            <p key={index} className="flex items-center gap-1.5 text-hunt-ink">
              <span
                className="inline-block h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              {`${entry.name}: ${entry.value}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      {props.chartData?.length > 0 ? (
        <LineChart
          data={props.chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e7e7e2" />
          <XAxis dataKey="time" stroke="#6d6d6d" />
          <YAxis stroke="#6d6d6d" />
          <Tooltip
            content={<CustomTooltip active={false} payload={[]} label={""} />}
          />
          <Legend />
          {Object.keys(props.chartData[0])
            .filter((key) => key !== "time")
            .map((team, index) => (
              <Line
                key={team}
                type="monotone"
                dataKey={team}
                stroke={colors[index]}
                strokeWidth={2}
                dot={false}
              />
            ))}
          {Object.keys(props.chartData[0])
            .filter((key) => key !== "time")
            .map((team, index) => (
              <Scatter
                key={`scatter-${team}`}
                data={props.chartData.filter(
                  (entry) => Number(entry[team]) % 20 === 0,
                )}
                fill={colors[index]}
                name={`${team} Solved`}
              >
                {props.chartData.map((entry, i) => (
                  <Scatter key={i} dataKey={team} fill={colors[index]} />
                ))}
              </Scatter>
            ))}
        </LineChart>
      ) : (
        <div></div>
      )}
    </ResponsiveContainer>
  );
};

export default progression;
