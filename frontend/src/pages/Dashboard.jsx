
import {
  Globe,
  ArrowUp,
  Clock,
  ArrowDown,
  Activity,
  Plus
} from "lucide-react";

import StatCard from "../components/StatCard";
import WebsiteTable from "../components/WebsiteTable";
import ResponseChart from "../components/ResponseChart";
import UptimeChart from "../components/UptimeChart";
import AIAnalysis from "../components/AIAnalysis";


function Dashboard({ websites = [], setActivePage }) {

  // Calculate website statistics
  const totalWebsites = websites.length;

  const upWebsites = websites.filter(
    website => website.status === "UP"
  ).length;

  const slowWebsites = websites.filter(
    website => website.status === "SLOW"
  ).length;

  const downWebsites = websites.filter(
    website => website.status === "DOWN"
  ).length;


  // Calculate actual overall uptime
  const monitoredWebsites = websites.filter(
    website => website.status !== "PENDING"
  );

  const overallUptime = monitoredWebsites.length > 0
    ? monitoredWebsites.reduce(
        (total, website) => total + Number(website.uptime || 0),
        0
      ) / monitoredWebsites.length
    : null;

  const uptimeDisplay = overallUptime !== null
    ? `${overallUptime.toFixed(2)}%`
    : "--";


  // Dashboard statistics
  const stats = [
    {
      title: "Total Monitors",
      value: totalWebsites,
      subtitle: "Monitored websites",
      icon: Globe,
      color: "bg-purple-500/15 text-purple-400"
    },
    {
      title: "Websites Up",
      value: upWebsites,
      subtitle: "Running normally",
      icon: ArrowUp,
      color: "bg-emerald-500/15 text-emerald-400"
    },
    {
      title: "Slow Websites",
      value: slowWebsites,
      subtitle: "Performance issues",
      icon: Clock,
      color: "bg-yellow-500/15 text-yellow-400"
    },
    {
      title: "Websites Down",
      value: downWebsites,
      subtitle: "Requires attention",
      icon: ArrowDown,
      color: "bg-red-500/15 text-red-400"
    },
    {
      title: "Overall Uptime",
      value: uptimeDisplay,
      subtitle: "Last 30 days",
      icon: Activity,
      color: "bg-blue-500/15 text-blue-400"
    }
  ];


  return (

    <main className="p-5 lg:p-8 space-y-7">

      {/* DASHBOARD HEADING */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">
            Website Uptime Monitor
          </h1>

          <p className="text-gray-400 text-sm mt-2">
            Keep your websites healthy, reliable, and always online.
          </p>

          <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full mt-4" />
        </div>

        <button
          onClick={() => setActivePage("Monitors")}
          className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white px-5 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-purple-900/30 transition-all duration-200 hover:-translate-y-0.5"
        >
          <Plus size={18} />
          Add Website
        </button>

      </div>


      {/* STATISTICS CARDS */}

      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">

        {stats.map(stat => (

          <StatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            subtitle={stat.subtitle}
            icon={stat.icon}
            color={stat.color}
          />

        ))}

      </section>


      {/* MONITORED WEBSITES - FULL WIDTH */}

      <section>

        <WebsiteTable
          websites={websites}
          setActivePage={setActivePage}
        />

      </section>


      {/* AI ISSUE ANALYSIS - SEPARATE FULL WIDTH SECTION */}

      <section className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold text-white">
            Website Health Intelligence
          </h2>

          <p className="text-gray-400 text-sm mt-1">
            AI-powered diagnosis and recommended actions for websites
            experiencing performance issues.
          </p>
        </div>

        <AIAnalysis websites={websites} />

      </section>


      {/* ANALYTICS CHARTS */}

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        <div className="xl:col-span-2 min-w-0">

          <ResponseChart websites={websites} />

        </div>

        <div className="min-w-0">

          <UptimeChart websites={websites} />

        </div>

      </section>

    </main>

  );

}

export default Dashboard;
