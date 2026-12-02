
import { useEffect, useState } from "react";

import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import { Activity, Clock, RefreshCw } from "lucide-react";
import { getWebsiteHistory } from "../services/api";


const formatResponse = (value) => {
  if (value == null) return "--";

  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)} s`;
  }

  return `${value} ms`;
};


function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  const visibleItems = payload.filter(
    item => item.value !== null && item.value !== undefined
  );

  return (
    <div className="bg-[#111329] border border-[#383B59] rounded-xl p-3 shadow-xl">
      <p className="text-gray-400 text-xs mb-2">{label}</p>

      {visibleItems.map((item) => (
        <div
          key={item.dataKey}
          className="flex items-center justify-between gap-5 mb-1"
        >
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />

            <span className="text-gray-300 text-xs">
              {item.name}
            </span>
          </div>

          <span className="text-white text-xs font-semibold">
            {formatResponse(item.value)}
          </span>
        </div>
      ))}
    </div>
  );
}


const chartColors = [
  "#FACC15",
  "#60A5FA",
  "#C084FC",
  "#34D399",
  "#FB7185",
  "#38BDF8",
  "#F97316"
];


function ResponseChart({ websites = [] }) {

  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Stable dependency based on website IDs
  const websiteIds = websites
    .map(site => site.id)
    .join(",");


  useEffect(() => {

    let cancelled = false;
    let isFetching = false;

    const fetchChartData = async () => {

      if (isFetching || cancelled) return;

      isFetching = true;

      try {

        if (!websiteIds) {
          setChartData([]);
          setHasError(false);
          setLoading(false);
          return;
        }

        const ids = websiteIds
          .split(",")
          .filter(Boolean);

        const historyResults = await Promise.all(
          ids.map(async (id) => {

            const history = await getWebsiteHistory(id);

            const site = websites.find(
              item => String(item.id) === id
            );

            return {
              site,
              history
            };
          })
        );

        const twentyFourHoursAgo =
          Date.now() - 24 * 60 * 60 * 1000;

        const allRecords = [];

        historyResults.forEach(({ site, history }) => {

          if (!site) return;

          history.forEach(record => {

            const checkedAt = new Date(
              record.checked_at
            );

            if (Number.isNaN(checkedAt.getTime())) return;

            if (checkedAt.getTime() < twentyFourHoursAgo) return;

            if (record.response_time == null) return;

            allRecords.push({
              site,
              timestamp: checkedAt.getTime(),
              responseTime: Number(record.response_time)
            });

          });

        });


        // Sort records chronologically
        allRecords.sort(
          (a, b) => a.timestamp - b.timestamp
        );


        // Build a common timeline for all websites
        const dataMap = new Map();

        allRecords.forEach(item => {

          // Group checks occurring in the same monitoring minute
          const bucket = Math.floor(
            item.timestamp / 60000
          ) * 60000;

          if (!dataMap.has(bucket)) {

            dataMap.set(bucket, {
              timestamp: bucket,
              time: new Date(bucket).toLocaleTimeString(
                [],
                {
                  hour: "2-digit",
                  minute: "2-digit"
                }
              )
            });

          }

          const dataPoint = dataMap.get(bucket);

          const dataKey = `site_${item.site.id}`;

          dataPoint[dataKey] = item.responseTime;

        });


        const formattedData = Array.from(
          dataMap.values()
        ).sort(
          (a, b) => a.timestamp - b.timestamp
        );


        if (!cancelled) {

          setChartData(formattedData);
          setHasError(false);
          setLastUpdated(new Date());

        }

      } catch (error) {

        console.error(
          "Failed to load response-time history:",
          error
        );

        if (!cancelled) {
          // Keep the previously loaded chart data
          setHasError(true);
        }

      } finally {

        isFetching = false;

        if (!cancelled) {
          setLoading(false);
        }

      }

    };


    // Initial history fetch
    setLoading(true);
    fetchChartData();


    // Refresh history every 60 seconds
    const refreshInterval = setInterval(
      fetchChartData,
      60000
    );


    return () => {
      cancelled = true;
      clearInterval(refreshInterval);
    };

  }, [websiteIds]);


  const hasData = chartData.length > 0;


  return (

    <div className="h-full bg-[#171A32] border border-white/5 rounded-2xl p-5 lg:p-6 shadow-lg shadow-black/10">

      {/* Chart Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

        <div className="flex items-center gap-2">

          <Activity size={19} className="text-purple-400" />

          <div>

            <h2 className="text-white text-base font-semibold">
              Response Time
            </h2>

            <p className="text-gray-500 text-xs mt-1">
              Actual website performance over the last 24 hours
            </p>

          </div>

        </div>


        <div className="flex items-center gap-2 bg-[#252744] border border-white/5 px-3 py-2 rounded-lg">

          <Clock size={13} className="text-purple-400" />

          <span className="text-gray-300 text-xs">
            Last 24 Hours
          </span>

        </div>

      </div>


      {/* Chart */}
      <div className="h-[260px] w-full">

        {loading ? (

          <div className="h-full flex items-center justify-center text-gray-400 text-sm">
            Loading response-time history...
          </div>

        ) : hasError && !hasData ? (

          <div className="h-full flex items-center justify-center text-red-400 text-sm">
            Could not load monitoring history.
          </div>

        ) : !hasData ? (

          <div className="h-full flex flex-col items-center justify-center text-gray-500 text-sm">

            <Activity size={28} className="mb-3 text-purple-400" />

            No response-time history available yet.

            <span className="text-xs mt-2">
              Monitoring results will appear here after website checks.
            </span>

          </div>

        ) : (

          <ResponsiveContainer width="100%" height="100%">

            <AreaChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 0,
                bottom: 0
              }}
            >

              <defs>

                <linearGradient
                  id="responseGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >

                  <stop
                    offset="0%"
                    stopColor="#A855F7"
                    stopOpacity={0.28}
                  />

                  <stop
                    offset="95%"
                    stopColor="#A855F7"
                    stopOpacity={0}
                  />

                </linearGradient>

              </defs>


              <CartesianGrid
                stroke="#292D49"
                strokeDasharray="3 5"
                vertical={false}
              />


              <XAxis
                dataKey="time"
                stroke="#777"
                tick={{
                  fill: "#8589A3",
                  fontSize: 10
                }}
                axisLine={false}
                tickLine={false}
                dy={10}
              />


              <YAxis
                stroke="#777"
                tick={{
                  fill: "#8589A3",
                  fontSize: 10
                }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatResponse}
                width={48}
              />


              <Tooltip
                content={<CustomTooltip />}
                cursor={{
                  stroke: "#777",
                  strokeDasharray: "4 4"
                }}
              />


              {/* Website response-time series */}
              {websites.map((site, index) => {

                const dataKey = `site_${site.id}`;

                const color =
                  chartColors[index % chartColors.length];


                if (index === 0) {

                  return (

                    <Area
                      key={site.id}
                      type="monotone"
                      dataKey={dataKey}
                      name={site.name}
                      stroke={color}
                      strokeWidth={2.5}
                      fill="url(#responseGradient)"
                      connectNulls={true}
                      dot={false}
                      activeDot={{
                        r: 4,
                        fill: color,
                        stroke: "#171A32",
                        strokeWidth: 2
                      }}
                    />

                  );

                }


                return (

                  <Line
                    key={site.id}
                    type="monotone"
                    dataKey={dataKey}
                    name={site.name}
                    stroke={color}
                    strokeWidth={2}
                    connectNulls={true}
                    dot={false}
                    activeDot={{ r: 4 }}
                  />

                );

              })}

            </AreaChart>

          </ResponsiveContainer>

        )}

      </div>


      {/* Dynamic Legend */}
      <div className="flex flex-wrap items-center justify-center gap-5 mt-4">

        {websites.map((site, index) => (

          <div
            key={site.id}
            className="flex items-center gap-2"
          >

            <span
              className="w-2 h-2 rounded-full"
              style={{
                backgroundColor:
                  chartColors[index % chartColors.length]
              }}
            />

            <span className="text-gray-400 text-xs">
              {site.name}
            </span>

          </div>

        ))}

      </div>


      {/* Last Updated */}
      <div className="flex items-center justify-center gap-2 mt-4">

        <RefreshCw size={11} className="text-gray-500" />

        <span className="text-gray-500 text-xs">
          {lastUpdated
            ? `Last updated at ${lastUpdated.toLocaleTimeString()}`
            : "Waiting for monitoring data"}
        </span>

      </div>

      {hasError && hasData && (
        <p className="text-yellow-400 text-xs text-center mt-2">
          Could not refresh the latest data. Showing previously loaded results.
        </p>
      )}

    </div>

  );

}

export default ResponseChart;
