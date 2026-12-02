
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip
} from "recharts";

import { Activity } from "lucide-react";


const COLORS = {
  UP: "#34D399",
  SLOW: "#FBBF24",
  DOWN: "#F87171"
};


function UptimeChart({ websites = [] }) {

  // Count websites by current status
  const upCount = websites.filter(
    site => site.status === "UP"
  ).length;

  const slowCount = websites.filter(
    site => site.status === "SLOW"
  ).length;

  const downCount = websites.filter(
    site => site.status === "DOWN"
  ).length;

  const total = upCount + slowCount + downCount;


  // Status distribution
  const data = [
    { name: "UP", value: upCount, color: COLORS.UP },
    { name: "SLOW", value: slowCount, color: COLORS.SLOW },
    { name: "DOWN", value: downCount, color: COLORS.DOWN }
  ];


  // Calculate average uptime
  // Include 0% uptime and exclude PENDING websites
  const uptimeValues = websites
    .filter(
      site =>
        site.status !== "PENDING" &&
        site.uptime !== null &&
        site.uptime !== undefined &&
        Number.isFinite(Number(site.uptime))
    )
    .map(site => Number(site.uptime));


  const averageUptime = uptimeValues.length > 0
    ? uptimeValues.reduce(
        (sum, value) => sum + value,
        0
      ) / uptimeValues.length
    : null;


  // Calculate status percentages
  const formatPercentage = (count) => {

    if (total === 0) return "0.0%";

    return `${((count / total) * 100).toFixed(1)}%`;
  };


  return (

    <div className="h-full bg-[#171A32] border border-white/5 rounded-2xl p-5 lg:p-6 shadow-lg shadow-black/10">

      {/* Header */}
      <div className="flex items-center gap-2 mb-2">

        <Activity
          size={19}
          className="text-purple-400"
        />

        <h2 className="text-white text-base font-semibold">
          Uptime Distribution
        </h2>

      </div>

      <p className="text-gray-500 text-xs mb-2">
        Current website status distribution
      </p>


      {/* Donut Chart */}
      <div className="h-[210px] w-full relative">

        {total > 0 ? (

          <>

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={data.filter(item => item.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={66}
                  outerRadius={88}
                  paddingAngle={4}
                  stroke="none"
                  cornerRadius={5}
                >

                  {data
                    .filter(item => item.value > 0)
                    .map(item => (

                      <Cell
                        key={item.name}
                        fill={item.color}
                      />

                    ))}

                </Pie>


                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111329",
                    border: "1px solid #383B59",
                    borderRadius: "10px",
                    color: "#fff",
                    fontSize: "12px"
                  }}
                  formatter={(value, name) => [
                    `${value} ${value === 1 ? "website" : "websites"}`,
                    name
                  ]}
                />

              </PieChart>

            </ResponsiveContainer>


            {/* Centre Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">

              <p className="text-white text-2xl font-bold">
                {averageUptime !== null
                  ? `${averageUptime.toFixed(2)}%`
                  : "--"}
              </p>

              <p className="text-gray-500 text-[10px] mt-1">
                Average Uptime
              </p>

            </div>

          </>

        ) : (

          <div className="h-full flex flex-col items-center justify-center">

            <Activity
              size={28}
              className="text-gray-600 mb-2"
            />

            <p className="text-gray-400 text-sm">
              No monitoring data yet
            </p>

            <p className="text-gray-600 text-xs mt-1">
              Add websites to view distribution
            </p>

          </div>

        )}

      </div>


      {/* Status Legend */}
      <div className="space-y-3 mt-2">

        {data.map(item => (

          <div
            key={item.name}
            className="flex items-center justify-between"
          >

            <div className="flex items-center gap-2">

              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor: item.color
                }}
              />

              <span className="text-gray-400 text-xs">
                {item.name}
              </span>

            </div>


            <div className="flex items-center gap-3">

              <span className="text-gray-500 text-xs">
                {item.value}
              </span>

              <span className="text-white text-xs font-medium w-12 text-right">
                {formatPercentage(item.value)}
              </span>

            </div>

          </div>

        ))}

      </div>


      <p className="text-gray-500 text-[10px] text-center mt-4">
        Uptime is calculated from recorded monitoring checks over the last 30 days.
      </p>

    </div>

  );

}

export default UptimeChart;
