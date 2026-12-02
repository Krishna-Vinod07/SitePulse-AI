
import { useEffect, useState, useCallback } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Monitors from "./pages/Monitors";
import Alerts from "./pages/Alerts";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

import {
  getWebsites,
  addWebsite as addWebsiteAPI,
  deleteWebsite as deleteWebsiteAPI
} from "./services/api";


function App() {

  const [activePage, setActivePage] = useState("Dashboard");

  const [websites, setWebsites] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // GLOBAL THEME STATE
  const [lightTheme, setLightTheme] = useState(() => {
    return localStorage.getItem("sitepulse-theme") === "light";
  });


  // Change theme across the entire application
  const toggleTheme = () => {

    setLightTheme((previous) => {
      const nextTheme = !previous;

      localStorage.setItem(
        "sitepulse-theme",
        nextTheme ? "light" : "dark"
      );

      return nextTheme;
    });

  };


  // Fetch latest website data from MySQL
  const fetchWebsites = useCallback(async () => {

    try {

      const data = await getWebsites();

      setWebsites(data);
      setError("");

    } catch (err) {

      console.error("Failed to load websites:", err);

      setError(
        "Could not connect to the backend. Please check that it is running."
      );

    } finally {

      setLoading(false);

    }

  }, []);


  // Initial fetch and automatic refresh every 30 seconds
  useEffect(() => {

    fetchWebsites();

    const refreshInterval = setInterval(() => {
      fetchWebsites();
    }, 30000);

    return () => clearInterval(refreshInterval);

  }, [fetchWebsites]);


  // Add website
  const addWebsite = async (website) => {

    try {

      await addWebsiteAPI(website);

      await fetchWebsites();

    } catch (err) {

      console.error("Failed to add website:", err);

      alert("Could not add website. Please try again.");

    }

  };


  // Delete website
  const deleteWebsite = async (id) => {

    try {

      await deleteWebsiteAPI(id);

      setWebsites((previous) =>
        previous.filter((website) => website.id !== id)
      );

    } catch (err) {

      console.error("Failed to delete website:", err);

      alert("Could not delete website. Please try again.");

    }

  };


  // Loading screen
  if (loading) {

    return (
      <div className="min-h-screen bg-[#0B0D1D] flex items-center justify-center text-white">
        Loading SitePulse AI...
      </div>
    );

  }


  return (

    <div
      className={`sitepulse-app min-h-screen flex transition-colors duration-300 ${
        lightTheme ? "theme-light" : "theme-dark"
      }`}
      data-theme={lightTheme ? "light" : "dark"}
    >

      {/* SIDEBAR */}

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />


      {/* MAIN CONTENT */}

      <div className="flex-1 min-w-0">

        {/* NAVBAR */}

        <Navbar
  websites={websites}
  setActivePage={setActivePage}
  lightTheme={lightTheme}
  toggleTheme={toggleTheme}
/>


        {/* BACKEND ERROR */}

        {error && (

          <div className="mx-6 mt-4 p-3 rounded-lg bg-red-500/10 text-red-400 text-sm">
            {error}
          </div>

        )}


        {/* DASHBOARD */}

        {activePage === "Dashboard" && (

          <Dashboard
            websites={websites}
            setActivePage={setActivePage}
          />

        )}


        {/* MONITORS */}

        {activePage === "Monitors" && (

          <Monitors
            websites={websites}
            onAdd={addWebsite}
            onDelete={deleteWebsite}
          />

        )}


        {/* ALERTS */}

        {activePage === "Alerts" && <Alerts />}


        {/* ANALYTICS */}

        {activePage === "Analytics" && (

          <Analytics websites={websites} />

        )}


        {/* SETTINGS */}

        {activePage === "Settings" && <Settings />}

      </div>

    </div>

  );

}

export default App;
