
import { useEffect, useState } from "react";

import {
  Search,
  Moon,
  Sun,
  Bell,
  User,
  ChevronDown,
  Command,
  Settings,
  LogOut,
  Globe,
  AlertTriangle,
  CheckCircle2,
  X
} from "lucide-react";

import { getAlerts } from "../services/api";


function Navbar({
  websites = [],
  setActivePage,
  lightTheme,
  toggleTheme
}) {

  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  const [showNotifications, setShowNotifications] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(false);

  const [showProfile, setShowProfile] = useState(false);


  // ==================================================
  // WEBSITE SEARCH
  // ==================================================

  const filteredWebsites = websites.filter((website) => {
    const query = search.toLowerCase();

    return (
      website.name?.toLowerCase().includes(query) ||
      website.url?.toLowerCase().includes(query)
    );
  });


  // ==================================================
  // FETCH NOTIFICATIONS
  // ==================================================

  const fetchAlerts = async () => {

    setAlertsLoading(true);

    try {
      const data = await getAlerts();
      setAlerts(Array.isArray(data) ? data : []);

    } catch (error) {
      console.error("Could not load notifications:", error);

    } finally {
      setAlertsLoading(false);
    }

  };


  useEffect(() => {

    if (showNotifications) {
      fetchAlerts();
    }

  }, [showNotifications]);


  // ==================================================
  // NAVIGATION
  // ==================================================

  const navigateTo = (page) => {

    if (setActivePage) {
      setActivePage(page);
    }

    setShowProfile(false);
    setShowNotifications(false);
    setShowSearch(false);

  };


  // ==================================================
  // SELECT SEARCH RESULT
  // ==================================================

  const selectWebsite = (website) => {

    setSearch("");
    navigateTo("Monitors");

  };


  // ==================================================
  // FORMAT ALERT DATE
  // ==================================================

  const formatDate = (date) => {

    if (!date) return "";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleString();

  };


  // ==================================================
  // ALERT COLORS
  // ==================================================

  const getAlertStyle = (type) => {

    if (type === "DOWN") {
      return "text-red-400 bg-red-500/10";
    }

    if (type === "SLOW") {
      return "text-yellow-400 bg-yellow-500/10";
    }

    return "text-emerald-400 bg-emerald-500/10";

  };


  // ==================================================
  // UI
  // ==================================================

  return (

    <header
      className={`sticky top-0 z-30 h-[76px] backdrop-blur-xl border-b flex items-center justify-between px-5 lg:px-8 gap-4 transition-colors ${
        lightTheme
          ? "bg-white/95 border-gray-200"
          : "bg-[#101225]/95 border-white/[0.06]"
      }`}
    >

      {/* =========================================
          SEARCH
      ========================================= */}

      <div className="relative w-full max-w-[420px]">

        <Search
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
        />

        <input
          type="text"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setShowSearch(true);
            setShowNotifications(false);
            setShowProfile(false);
          }}
          onFocus={() => setShowSearch(true)}
          onKeyDown={(event) => {

            if (event.key === "Escape") {
              setShowSearch(false);
            }

            if (event.key === "Enter" && filteredWebsites.length > 0) {
              selectWebsite(filteredWebsites[0]);
            }

          }}
          placeholder="Search websites, monitors..."
          className={`w-full border rounded-xl py-2.5 pl-11 pr-16 text-sm outline-none focus:ring-2 focus:ring-purple-500/10 transition-all ${
            lightTheme
              ? "bg-gray-100 border-gray-200 text-gray-900 placeholder:text-gray-500 focus:border-purple-500"
              : "bg-[#1A1D36] border-white/[0.06] text-white placeholder:text-gray-500 focus:border-purple-500/50"
          }`}
        />

        <div
          className={`absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 border rounded-md px-1.5 py-1 ${
            lightTheme
              ? "bg-gray-200 border-gray-300"
              : "bg-[#252744] border-white/5"
          }`}
        >
          <Command size={11} className="text-gray-500" />
          <span className="text-gray-500 text-[10px]">K</span>
        </div>


        {/* SEARCH RESULTS */}

        {showSearch && search.trim() && (

          <div
            className={`absolute top-full left-0 mt-2 w-full border rounded-xl shadow-2xl overflow-hidden z-50 ${
              lightTheme
                ? "bg-white border-gray-200"
                : "bg-[#191B34] border-white/10"
            }`}
          >

            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-500/10">

              <p className="text-gray-500 text-xs font-semibold">
                SEARCH RESULTS
              </p>

              <button
                onClick={() => {
                  setSearch("");
                  setShowSearch(false);
                }}
                className="text-gray-500 hover:text-purple-500"
              >
                <X size={15} />
              </button>

            </div>


            {filteredWebsites.length > 0 ? (

              <div className="max-h-64 overflow-y-auto">

                {filteredWebsites.slice(0, 8).map((website) => (

                  <button
                    key={website.id}
                    onClick={() => selectWebsite(website)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      lightTheme
                        ? "hover:bg-purple-50"
                        : "hover:bg-purple-500/10"
                    }`}
                  >

                    <Globe
                      size={17}
                      className="text-purple-400 shrink-0"
                    />

                    <div className="min-w-0 flex-1">

                      <p className={`text-sm font-medium truncate ${
                        lightTheme ? "text-gray-900" : "text-white"
                      }`}>
                        {website.name}
                      </p>

                      <p className="text-gray-500 text-xs truncate">
                        {website.url}
                      </p>

                    </div>

                    <span
                      className={`text-[10px] font-semibold ${
                        website.status === "UP"
                          ? "text-emerald-400"
                          : website.status === "DOWN"
                          ? "text-red-400"
                          : website.status === "SLOW"
                          ? "text-yellow-400"
                          : "text-gray-400"
                      }`}
                    >
                      {website.status}
                    </span>

                  </button>

                ))}

              </div>

            ) : (

              <p className="text-gray-500 text-sm text-center py-6">
                No matching websites found.
              </p>

            )}

          </div>

        )}

      </div>


      {/* =========================================
          RIGHT SECTION
      ========================================= */}

      <div className="flex items-center gap-3 sm:gap-5 shrink-0">


        {/* THEME BUTTON */}

        <button
          type="button"
          title={lightTheme ? "Switch to dark mode" : "Switch to light mode"}
          onClick={toggleTheme}
          className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all ${
            lightTheme
              ? "text-purple-600 hover:bg-gray-100"
              : "text-gray-400 hover:text-white hover:bg-white/5"
          }`}
        >

          {lightTheme
            ? <Sun size={19} />
            : <Moon size={19} />
          }

        </button>


        {/* =========================================
            NOTIFICATIONS
        ========================================= */}

        <div className="relative">

          <button
            type="button"
            title="Notifications"
            onClick={() => {
              setShowNotifications((previous) => !previous);
              setShowProfile(false);
              setShowSearch(false);
            }}
            className={`relative w-9 h-9 flex items-center justify-center rounded-xl transition-all ${
              lightTheme
                ? "text-gray-600 hover:bg-gray-100"
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >

            <Bell size={19} />

            {alerts.length > 0 && (

              <span
                className={`absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 ${
                  lightTheme ? "border-white" : "border-[#101225]"
                }`}
              />

            )}

          </button>


          {/* NOTIFICATION PANEL */}

          {showNotifications && (

            <div
              className={`absolute right-0 top-full mt-3 w-[340px] max-w-[90vw] border rounded-xl shadow-2xl z-50 overflow-hidden ${
                lightTheme
                  ? "bg-white border-gray-200"
                  : "bg-[#191B34] border-white/10"
              }`}
            >

              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-500/10">

                <div>

                  <h3 className={`font-semibold text-sm ${
                    lightTheme ? "text-gray-900" : "text-white"
                  }`}>
                    Notifications
                  </h3>

                  <p className="text-gray-500 text-xs mt-1">
                    Recent website alerts
                  </p>

                </div>

                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-gray-500 hover:text-purple-500"
                >
                  <X size={16} />
                </button>

              </div>


              <div className="max-h-[350px] overflow-y-auto">

                {alertsLoading ? (

                  <p className="text-gray-500 text-sm text-center py-8">
                    Loading notifications...
                  </p>

                ) : alerts.length > 0 ? (

                  alerts.slice(0, 8).map((alert) => (

                    <div
                      key={alert.id}
                      className="flex gap-3 px-4 py-3 border-b border-gray-500/10"
                    >

                      <div
                        className={`p-2 rounded-lg h-fit ${getAlertStyle(alert.alert_type)}`}
                      >
                        <AlertTriangle size={16} />
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className={`text-sm font-medium ${
                          lightTheme ? "text-gray-900" : "text-white"
                        }`}>
                          {alert.website_name || "Website Alert"}
                        </p>

                        <p className="text-gray-500 text-xs leading-5 mt-1">
                          {alert.message}
                        </p>

                        <p className="text-gray-400 text-[10px] mt-2">
                          {formatDate(alert.created_at)}
                        </p>

                      </div>

                    </div>

                  ))

                ) : (

                  <div className="py-8 text-center">

                    <CheckCircle2
                      size={28}
                      className="text-emerald-400 mx-auto mb-2"
                    />

                    <p className={`text-sm ${
                      lightTheme ? "text-gray-900" : "text-white"
                    }`}>
                      No notifications
                    </p>

                    <p className="text-gray-500 text-xs mt-1">
                      No monitoring alerts have been recorded.
                    </p>

                  </div>

                )}

              </div>


              <button
                onClick={() => navigateTo("Alerts")}
                className="w-full text-center text-purple-500 text-xs font-semibold py-3 hover:bg-purple-500/10 border-t border-gray-500/10"
              >
                View All Alerts
              </button>

            </div>

          )}

        </div>


        {/* DIVIDER */}

        <div
          className={`hidden sm:block h-9 w-px ${
            lightTheme ? "bg-gray-200" : "bg-white/10"
          }`}
        />


        {/* =========================================
            ADMIN PROFILE
        ========================================= */}

        <div className="relative">

          <button
            type="button"
            onClick={() => {
              setShowProfile((previous) => !previous);
              setShowNotifications(false);
              setShowSearch(false);
            }}
            className={`flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-all ${
              lightTheme
                ? "hover:bg-gray-100"
                : "hover:bg-white/[0.04]"
            }`}
          >

            <div className="w-9 h-9 bg-gradient-to-br from-purple-500 to-indigo-700 rounded-full flex items-center justify-center shadow-lg shadow-purple-900/30">

              <User size={18} className="text-white" />

            </div>

            <div className="hidden sm:block text-left">

              <p className={`text-sm font-semibold ${
                lightTheme ? "text-gray-900" : "text-white"
              }`}>
                Admin
              </p>

              <p className="text-gray-500 text-[11px]">
                Administrator
              </p>

            </div>

            <ChevronDown
              size={15}
              className={`hidden sm:block transition-transform ${
                showProfile ? "rotate-180" : ""
              } text-gray-500`}
            />

          </button>


          {/* PROFILE DROPDOWN */}

          {showProfile && (

            <div
              className={`absolute right-0 top-full mt-3 w-56 border rounded-xl shadow-2xl z-50 overflow-hidden ${
                lightTheme
                  ? "bg-white border-gray-200"
                  : "bg-[#191B34] border-white/10"
              }`}
            >

              <div className="px-4 py-4 border-b border-gray-500/10">

                <p className={`text-sm font-semibold ${
                  lightTheme ? "text-gray-900" : "text-white"
                }`}>
                  Admin
                </p>

                <p className="text-gray-500 text-xs mt-1">
                  SitePulse AI Administrator
                </p>

              </div>


              <button
                onClick={() => navigateTo("Settings")}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                  lightTheme
                    ? "text-gray-700 hover:bg-purple-50"
                    : "text-gray-300 hover:bg-purple-500/10 hover:text-white"
                }`}
              >

                <Settings size={16} className="text-purple-400" />

                Settings

              </button>


              <div className="border-t border-gray-500/10">

                <button
                  onClick={() => setShowProfile(false)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                    lightTheme
                      ? "text-gray-600 hover:bg-gray-100"
                      : "text-gray-400 hover:bg-white/5"
                  }`}
                >

                  <LogOut size={16} />

                  Close Menu

                </button>

              </div>

            </div>

          )}

        </div>

      </div>

    </header>

  );

}

export default Navbar;
