
import { useEffect, useState } from "react";

import {
  Settings as SettingsIcon,
  Save,
  LoaderCircle,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import {
  getSettings,
  updateSettings
} from "../services/api";


function Settings() {

  const [interval, setInterval] = useState("60");
  const [threshold, setThreshold] = useState("1000");
  const [timeout, setTimeoutValue] = useState("10");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");


  useEffect(() => {

    const fetchSettings = async () => {

      try {
        const data = await getSettings();

        setInterval(String(data.monitoring_interval));
        setThreshold(String(data.slow_threshold));
        setTimeoutValue(String(data.request_timeout));

      } catch (err) {
        console.error("Could not load settings:", err);
        setError("Could not load settings from the backend.");

      } finally {
        setLoading(false);
      }

    };

    fetchSettings();

  }, []);


  const handleSave = async () => {

    setMessage("");
    setError("");

    const intervalValue = Number(interval);
    const thresholdValue = Number(threshold);
    const timeoutValue = Number(timeout);

    if (
      !Number.isInteger(intervalValue) ||
      intervalValue < 30 ||
      intervalValue > 300
    ) {
      setError("Monitoring interval must be between 30 and 300 seconds.");
      return;
    }

    if (
      !Number.isInteger(thresholdValue) ||
      thresholdValue < 100 ||
      thresholdValue > 5000
    ) {
      setError("Slow threshold must be between 100 and 5000 ms.");
      return;
    }

    if (
      !Number.isInteger(timeoutValue) ||
      timeoutValue < 1 ||
      timeoutValue > 30
    ) {
      setError("Request timeout must be between 1 and 30 seconds.");
      return;
    }

    setSaving(true);

    try {

      await updateSettings({
        monitoring_interval: intervalValue,
        slow_threshold: thresholdValue,
        request_timeout: timeoutValue
      });

      setMessage("Settings saved and monitoring configuration updated.");

    } catch (err) {

      console.error("Could not save settings:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to save settings. Please try again."
      );

    } finally {
      setSaving(false);
    }

  };


  if (loading) {
    return (
      <div className="p-8 text-gray-400">
        <LoaderCircle className="inline animate-spin mr-2" size={18} />
        Loading settings...
      </div>
    );
  }


  return (

    <main className="p-5 lg:p-8 space-y-7">

      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-white">
          Settings
        </h1>

        <p className="text-gray-400 text-sm mt-2">
          Configure your website monitoring preferences.
        </p>

        <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-fuchsia-500 rounded-full mt-4" />
      </div>


      <section className="bg-[#171A32] border border-white/5 rounded-2xl p-6 max-w-2xl">

        <div className="flex items-center gap-3 mb-7">

          <SettingsIcon className="text-purple-400" size={23} />

          <h2 className="text-white text-lg font-semibold">
            Monitoring Configuration
          </h2>

        </div>


        <div className="space-y-6">

          <div>
            <label className="text-gray-300 text-sm block mb-2">
              Monitoring Interval
            </label>

            <select
              value={interval}
              onChange={e => setInterval(e.target.value)}
              className="w-full bg-[#0B0D1D] border border-white/10 rounded-xl p-3 text-white"
            >
              <option value="30">30 seconds</option>
              <option value="60">60 seconds</option>
              <option value="120">2 minutes</option>
              <option value="300">5 minutes</option>
            </select>

            <p className="text-gray-500 text-xs mt-2">
              How frequently websites are checked.
            </p>
          </div>


          <div>
            <label className="text-gray-300 text-sm block mb-2">
              SLOW Response Threshold (ms)
            </label>

            <input
              type="number"
              min="100"
              max="5000"
              value={threshold}
              onChange={e => setThreshold(e.target.value)}
              className="w-full bg-[#0B0D1D] border border-white/10 rounded-xl p-3 text-white"
            />

            <p className="text-gray-500 text-xs mt-2">
              Responses at or above this value are marked SLOW.
            </p>
          </div>


          <div>
            <label className="text-gray-300 text-sm block mb-2">
              Request Timeout (seconds)
            </label>

            <input
              type="number"
              min="1"
              max="30"
              value={timeout}
              onChange={e => setTimeoutValue(e.target.value)}
              className="w-full bg-[#0B0D1D] border border-white/10 rounded-xl p-3 text-white"
            />

            <p className="text-gray-500 text-xs mt-2">
              Maximum time allowed for a website response.
            </p>
          </div>


          {error && (
            <div className="flex gap-2 items-start text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">
              <AlertCircle size={17} />
              {error}
            </div>
          )}


          {message && (
            <div className="flex gap-2 items-start text-emerald-400 text-sm bg-emerald-500/10 p-3 rounded-lg">
              <CheckCircle size={17} />
              {message}
            </div>
          )}


          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-5 py-3 rounded-xl flex items-center gap-2 transition"
          >
            {saving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}

            {saving ? "Saving..." : "Save Settings"}
          </button>

        </div>

      </section>

    </main>

  );

}

export default Settings;
