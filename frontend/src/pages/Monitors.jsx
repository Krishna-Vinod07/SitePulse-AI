
import { useState } from "react";
import {
  Plus,
  Search,
  Globe,
  Trash2,
  ExternalLink,
  Activity
} from "lucide-react";

import AddWebsiteModal from "../components/AddWebsiteModal";

function Monitors({ websites = [], onAdd, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  // Support both MySQL snake_case and React camelCase fields
  const getResponseTime = (site) =>
    site.responseTime ?? site.response_time ?? null;

  const getUptime = (site) =>
    Number(site.uptime ?? 0);

  const getLastChecked = (site) => {
    const value = site.lastChecked ?? site.last_checked;

    if (!value) return "Not checked yet";

    return new Date(value).toLocaleString();
  };

  const filteredWebsites = websites.filter((site) => {
    const name = (site.name || "").toLowerCase();
    const url = (site.url || "").toLowerCase();

    const matchesSearch =
      name.includes(search.toLowerCase()) ||
      url.includes(search.toLowerCase());

    const matchesStatus =
      filter === "ALL" || site.status === filter;

    return matchesSearch && matchesStatus;
  });

  const statusStyle = {
    UP: "bg-emerald-500/10 text-emerald-400",
    SLOW: "bg-yellow-500/10 text-yellow-400",
    DOWN: "bg-red-500/10 text-red-400",
    PENDING: "bg-gray-500/10 text-gray-400"
  };

  return (
    <div className="p-8 space-y-7">

      <div className="flex flex-wrap justify-between gap-4 items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Monitors</h1>
          <p className="text-gray-400 text-sm mt-2">
            Manage and monitor your websites.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus size={18} />
          Add Website
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        {[
          ["Total", websites.length],
          ["UP", websites.filter(w => w.status === "UP").length],
          ["DOWN", websites.filter(w => w.status === "DOWN").length]
        ].map(([label, value]) => (
          <div
            key={label}
            className="bg-[#171A32] border border-white/5 rounded-2xl p-5"
          >
            <p className="text-gray-400 text-sm">
              {label} Websites
            </p>
            <h2 className="text-3xl font-bold text-white mt-2">
              {value}
            </h2>
          </div>
        ))}

      </div>

      <div className="bg-[#171A32] border border-white/5 rounded-2xl p-6">

        <div className="flex flex-wrap justify-between gap-4 mb-6">

          <div className="relative w-full md:w-80">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search websites..."
              className="w-full bg-[#0B0D1D] border border-white/10 rounded-xl py-3 pl-10 pr-3 text-white outline-none focus:border-purple-500"
            />
          </div>

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            className="bg-[#0B0D1D] border border-white/10 rounded-xl px-4 py-3 text-gray-300 outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="UP">UP</option>
            <option value="SLOW">SLOW</option>
            <option value="DOWN">DOWN</option>
            <option value="PENDING">PENDING</option>
          </select>

        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead>
              <tr className="text-gray-500 text-xs border-b border-white/5">
                <th className="pb-4">WEBSITE</th>
                <th className="pb-4">STATUS</th>
                <th className="pb-4">UPTIME</th>
                <th className="pb-4">RESPONSE</th>
                <th className="pb-4">LAST CHECKED</th>
                <th className="pb-4">ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredWebsites.map(site => (
                <tr
                  key={site.id}
                  className="border-b border-white/5 last:border-0"
                >

                  <td className="py-5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-[#252744] rounded-lg">
                        <Globe size={18} className="text-purple-400" />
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

                  <td className="py-5">
                    <span
                      className={`px-3 py-1 rounded-full text-xs ${
                        statusStyle[site.status] || statusStyle.PENDING
                      }`}
                    >
                      {site.status || "PENDING"}
                    </span>
                  </td>

                  <td className="py-5 text-gray-300 text-sm">
                    {getUptime(site).toFixed(2)}%
                  </td>

                  <td className="py-5 text-gray-300 text-sm">
                    {getResponseTime(site) == null
                      ? "--"
                      : `${getResponseTime(site)} ms`}
                  </td>

                  <td className="py-5 text-gray-400 text-sm">
                    {getLastChecked(site)}
                  </td>

                  <td className="py-5">
                    <div className="flex items-center gap-3">

                      <a
                        href={site.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-gray-400 hover:text-purple-400"
                        title="Visit website"
                      >
                        <ExternalLink size={17} />
                      </a>

                      <button
                        onClick={() => onDelete(site.id)}
                        className="text-gray-400 hover:text-red-400"
                        title="Remove website"
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {filteredWebsites.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-12 text-gray-500"
                  >
                    <Activity className="mx-auto mb-3" />
                    No websites found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <AddWebsiteModal
          onClose={() => setShowModal(false)}
          onAdd={onAdd}
        />
      )}

    </div>
  );
}

export default Monitors;
