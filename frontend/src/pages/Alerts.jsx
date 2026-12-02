
import { useEffect, useState } from "react";

import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  RefreshCw,
  LoaderCircle,
  AlertCircle
} from "lucide-react";

import { getAlerts } from "../services/api";


function Alerts() {

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch alerts from backend
  const fetchAlerts = async () => {

    try {
      const data = await getAlerts();

      setAlerts(data);
      setError("");

    } catch (err) {

      console.error("Failed to fetch alerts:", err);

      setError(
        "Unable to load alerts. Please check your backend connection."
      );

    } finally {
      setLoading(false);
    }
  };


  // Initial fetch and automatic refresh every 30 seconds
  useEffect(() => {

    fetchAlerts();

    const interval = setInterval(() => {
      fetchAlerts();
    }, 30000);

    return () => clearInterval(interval);

  }, []);


  // Calculate summary statistics
  const totalAlerts = alerts.length;

  const issueAlerts = alerts.filter(
    alert =>
      alert.alert_type === "SLOW" ||
      alert.alert_type === "DOWN"
  ).length;

  const recoveryAlerts = alerts.filter(
    alert => alert.alert_type === "RECOVERY"
  ).length;


  // Format date and time
  const formatDate = (dateValue) => {

    if (!dateValue) return "Unknown time";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Unknown time";
    }

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };


  // Alert appearance based on type
  const getAlertStyle = (type) => {

    switch (type) {

      case "DOWN":
        return {
          label: "Website Down",
          severity: "Critical",
          icon: AlertTriangle,
          color: "text-red-400",
          background: "bg-red-500/10",
          border: "border-red-500/20"
        };

      case "SLOW":
        return {
          label: "Slow Response",
          severity: "Warning",
          icon: AlertCircle,
          color: "text-yellow-400",
          background: "bg-yellow-500/10",
          border: "border-yellow-500/20"
        };

      case "RECOVERY":
        return {
          label: "Website Recovered",
          severity: "Recovery",
          icon: CheckCircle,
          color: "text-emerald-400",
          background: "bg-emerald-500/10",
          border: "border-emerald-500/20"
        };

      default:
        return {
          label: type || "Notification",
          severity: "Info",
          icon: Activity,
          color: "text-blue-400",
          background: "bg-blue-500/10",
          border: "border-blue-500/20"
        };
    }
  };


  return (

    <main className="p-5 lg:p-8 space-y-7">

      {/* Page Heading */}
      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-white">
            Alerts & Incidents
          </h1>

          <p className="text-gray-400 text-sm mt-2">
            Monitor website issues and recovery events.
          </p>

          <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full mt-4" />
        </div>

        <button
          onClick={fetchAlerts}
          className="flex items-center gap-2 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/20 text-purple-300 px-4 py-2.5 rounded-xl text-sm transition"
        >
          <RefreshCw size={16} />
          Refresh Alerts
        </button>

      </div>


      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        {[
          {
            title: "Total Alerts",
            value: totalAlerts,
            icon: Activity,
            color: "text-purple-400",
            background: "bg-purple-500/15"
          },
          {
            title: "Issue Alerts",
            value: issueAlerts,
            icon: AlertTriangle,
            color: "text-yellow-400",
            background: "bg-yellow-500/15"
          },
          {
            title: "Recovery Alerts",
            value: recoveryAlerts,
            icon: CheckCircle,
            color: "text-emerald-400",
            background: "bg-emerald-500/15"
          }
        ].map((item) => {

          const Icon = item.icon;

          return (

            <div
              key={item.title}
              className="bg-[#171A32] border border-white/5 rounded-2xl p-5"
            >

              <div className="flex justify-between items-center">

                <p className="text-gray-400 text-sm">
                  {item.title}
                </p>

                <div className={`p-2.5 rounded-xl ${item.background}`}>
                  <Icon className={item.color} size={20} />
                </div>

              </div>

              <h2 className="text-white text-3xl font-bold mt-3">
                {item.value}
              </h2>

            </div>
          );
        })}

      </section>


      {/* Recent Alerts */}
      <section className="bg-[#171A32] border border-white/5 rounded-2xl p-5 lg:p-6">

        <div className="flex justify-between items-center mb-6">

          <div>
            <h2 className="text-white font-semibold text-lg">
              Recent Alerts
            </h2>

            <p className="text-gray-400 text-xs mt-1">
              Live alerts from your monitored websites
            </p>
          </div>

          <span className="text-xs text-gray-400">
            {alerts.length} records
          </span>

        </div>


        {/* Loading */}
        {loading && (

          <div className="flex justify-center items-center py-12 text-gray-400 gap-2">
            <LoaderCircle size={20} className="animate-spin" />
            Loading alerts...
          </div>

        )}


        {/* Error */}
        {!loading && error && (

          <div className="text-center py-10">

            <AlertTriangle className="text-red-400 mx-auto mb-3" size={30} />

            <p className="text-red-400 text-sm">
              {error}
            </p>

          </div>

        )}


        {/* Empty State */}
        {!loading && !error && alerts.length === 0 && (

          <div className="flex flex-col items-center justify-center py-12 text-center">

            <CheckCircle size={42} className="text-emerald-400 mb-3" />

            <h3 className="text-white font-semibold">
              No Alerts Yet
            </h3>

            <p className="text-gray-400 text-sm mt-2">
              Website alerts will appear here when a status change is detected.
            </p>

          </div>

        )}


        {/* Alert List */}
        {!loading && !error && alerts.length > 0 && (

          <div className="space-y-4">

            {alerts.map((alert) => {

              const style = getAlertStyle(alert.alert_type);
              const Icon = style.icon;

              return (

                <div
                  key={alert.id}
                  className={`border ${style.border} rounded-xl p-4 lg:p-5 hover:bg-white/[0.02] transition`}
                >

                  <div className="flex flex-wrap justify-between gap-4">

                    <div className="flex gap-3 min-w-0">

                      <div className={`p-2.5 rounded-xl h-fit ${style.background}`}>
                        <Icon className={style.color} size={20} />
                      </div>

                      <div className="min-w-0">

                        <h3 className="text-white font-semibold">
                          {alert.website_name || `Website #${alert.website_id}`}
                        </h3>

                        <p className="text-gray-400 text-sm mt-1">
                          {style.label}
                        </p>

                        {alert.website_url && (
                          <p className="text-gray-500 text-xs mt-1 truncate">
                            {alert.website_url}
                          </p>
                        )}

                      </div>

                    </div>


                    <div className="flex flex-col items-start sm:items-end gap-2">

                      <span className={`text-xs px-3 py-1 rounded-full ${style.background} ${style.color}`}>
                        {style.severity}
                      </span>

                      <span className="text-gray-500 text-xs flex items-center gap-1">
                        <Clock size={13} />
                        {formatDate(alert.created_at)}
                      </span>

                    </div>

                  </div>


                  <p className="text-gray-300 text-sm leading-6 mt-4 pl-1">
                    {alert.message}
                  </p>

                </div>

              );
            })}

          </div>

        )}

      </section>

      <p className="text-gray-500 text-xs text-center">
        Alerts automatically refresh every 30 seconds.
      </p>

    </main>
  );
}

export default Alerts;
