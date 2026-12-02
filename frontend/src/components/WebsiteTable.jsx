
import {
  ExternalLink,
  MoreVertical,
  Globe
} from "lucide-react";

function WebsiteTable({ websites, setActivePage }) {

  const getStatusStyle = (status) => {
    switch (status) {
      case "UP":
        return "bg-emerald-500/10 text-emerald-400";

      case "SLOW":
        return "bg-yellow-500/10 text-yellow-400";

      case "DOWN":
        return "bg-red-500/10 text-red-400";

      default:
        return "bg-gray-500/10 text-gray-400";
    }
  };

  return (
    <div className="bg-[#171A32] border border-white/5 rounded-2xl p-6">

      {/* Heading */}
      <div className="flex justify-between items-center mb-6">

        <div>
          <h2 className="text-white text-lg font-semibold">
            Monitored Websites
          </h2>

          <p className="text-gray-500 text-sm mt-1">
            Overview of your monitored websites
          </p>
        </div>

        <button
          onClick={() => setActivePage?.("Monitors")}
          className="text-purple-400 text-sm hover:text-purple-300"
        >
          View All
        </button>

      </div>

      {/* Website Table */}
      <div className="overflow-x-auto">

        <table className="w-full text-left">

          <thead>
            <tr className="text-gray-500 text-xs border-b border-white/5">

              <th className="pb-4 font-medium">WEBSITE</th>
              <th className="pb-4 font-medium">STATUS</th>
              <th className="pb-4 font-medium">UPTIME</th>
              <th className="pb-4 font-medium">RESPONSE</th>
              <th className="pb-4 font-medium">ACTION</th>

            </tr>
          </thead>

          <tbody>

            {websites.length > 0 ? (

              websites.slice(0, 5).map((site) => (

                <tr
                  key={site.id}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                >

                  {/* Website details */}
                  <td className="py-5">

                    <div className="flex items-center gap-3">

                      <div className="bg-[#252744] p-2 rounded-lg">
                        <Globe
                          size={18}
                          className="text-purple-400"
                        />
                      </div>

                      <div>
                        <p className="text-white text-sm font-medium">
                          {site.name}
                        </p>

                        <p className="text-gray-500 text-xs mt-1">
                          {site.url}
                        </p>
                      </div>

                    </div>

                  </td>

                  {/* Status */}
                  <td className="py-5">

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(site.status)}`}
                    >
                      {site.status}
                    </span>

                  </td>

                  {/* Uptime */}
                  <td className="py-5 text-gray-300 text-sm">
                    {typeof site.uptime === "number"
                      ? `${site.uptime.toFixed(2)}%`
                      : site.uptime || "--"}
                  </td>

                  {/* Response time */}
                  <td className="py-5 text-gray-300 text-sm">
                    {site.responseTime != null
                      ? `${site.responseTime} ms`
                      : site.response || "--"}
                  </td>

                  {/* Actions */}
                  <td className="py-5">

                    <div className="flex gap-3">

                      <a
                        href={site.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-gray-400 hover:text-purple-400"
                        title="Open website"
                      >
                        <ExternalLink size={17} />
                      </a>

                      <button
                        className="text-gray-400 hover:text-white"
                        title="More options"
                      >
                        <MoreVertical size={17} />
                      </button>

                    </div>

                  </td>

                </tr>

              ))

            ) : (

              <tr>
                <td
                  colSpan="5"
                  className="text-center py-10 text-gray-500"
                >
                  No websites added yet. Add a website to start monitoring.
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default WebsiteTable;
