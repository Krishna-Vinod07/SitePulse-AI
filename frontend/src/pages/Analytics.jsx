
import {
  Activity,
  Clock,
  Globe
} from "lucide-react";

import ResponseChart from "../components/ResponseChart";
import UptimeChart from "../components/UptimeChart";


function Analytics({ websites = [] }) {

  // Average uptime of monitored websites
  const monitoredWebsites = websites.filter(
    site => site.status !== "PENDING"
  );

  const uptimeValues = monitoredWebsites.map(
    site => Number(site.uptime ?? 0)
  );

  const averageUptime = uptimeValues.length > 0
    ? uptimeValues.reduce((sum, value) => sum + value, 0)
      / uptimeValues.length
    : null;


  // Average latest response time
  const responseTimes = monitoredWebsites
    .map(site => Number(site.response_time ?? site.responseTime))
    .filter(
      value => Number.isFinite(value) && value > 0
    );

  const averageResponse = responseTimes.length > 0
    ? responseTimes.reduce((sum, value) => sum + value, 0)
      / responseTimes.length
    : null;


  // Total monitored websites
  const totalWebsites = websites.length;


  // Analytics metric cards
  const metrics = [
    {
      title: "Average Uptime",
      value: averageUptime !== null
        ? `${averageUptime.toFixed(2)}%`
        : "--",
      subtitle: "Last 30 days",
      icon: Activity
    },
    {
      title: "Average Response",
      value: averageResponse !== null
        ? `${Math.round(averageResponse)} ms`
        : "--",
      subtitle: "Latest monitoring results",
      icon: Clock
    },
    {
      title: "Total Websites",
      value: totalWebsites,
      subtitle: "Registered monitors",
      icon: Globe
    }
  ];


  return (

    <main className="p-5 lg:p-8 space-y-7">

      {/* Page Heading */}
      <div>

        <h1 className="text-2xl lg:text-3xl font-bold text-white">
          Analytics
        </h1>

        <p className="text-gray-400 text-sm mt-2">
          Analyze website availability and performance.
        </p>

        <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full mt-4" />

      </div>


      {/* Metrics */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">

        {metrics.map(({ title, value, subtitle, icon: Icon }) => (

          <div
            key={title}
            className="bg-[#171A32] border border-white/5 rounded-2xl p-5"
          >

            <div className="flex justify-between items-center">

              <p className="text-gray-400 text-sm">
                {title}
              </p>

              <div className="bg-purple-500/15 p-2.5 rounded-xl">
                <Icon className="text-purple-400" size={21} />
              </div>

            </div>

            <h2 className="text-white text-3xl font-bold mt-3">
              {value}
            </h2>

            <p className="text-gray-500 text-xs mt-2">
              {subtitle}
            </p>

          </div>

        ))}

      </section>


      {/* Performance Charts */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        <div className="min-w-0">
          <ResponseChart websites={websites} />
        </div>

        <div className="min-w-0">
          <UptimeChart websites={websites} />
        </div>

      </section>

    </main>

  );

}

export default Analytics;
