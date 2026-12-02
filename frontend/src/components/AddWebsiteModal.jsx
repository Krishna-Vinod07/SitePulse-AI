
import { useState } from "react";
import { X, Globe, Plus } from "lucide-react";

function AddWebsiteModal({ onClose, onAdd }) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedUrl = url.trim();
    let parsedUrl;

    try {
      parsedUrl = new URL(
        /^https?:\/\//i.test(trimmedUrl)
          ? trimmedUrl
          : `https://${trimmedUrl}`
      );
    } catch {
      setError("Please enter a valid website URL.");
      return;
    }

    if (
      !["http:", "https:"].includes(parsedUrl.protocol) ||
      !parsedUrl.hostname.includes(".") ||
      parsedUrl.hostname === "localhost"
    ) {
      setError("Please enter a valid public website URL.");
      return;
    }

    onAdd({
      id: Date.now(),
      name: name.trim() || parsedUrl.hostname,
      url: parsedUrl.href.replace(/\/$/, ""),
      status: "PENDING",
      uptime: 0,
      responseTime: null,
      lastChecked: "Not checked yet"
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">

      <div className="bg-[#171A32] border border-white/10 rounded-2xl w-full max-w-md p-6">

        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-white text-xl font-semibold">
              Add Website
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              Start monitoring a website
            </p>
          </div>

          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="text-gray-300 text-sm block mb-2">
              Website Name
            </label>

            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My Website"
              className="w-full bg-[#0B0D1D] border border-white/10 rounded-xl p-3 text-white outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="text-gray-300 text-sm block mb-2">
              Website URL *
            </label>

            <div className="flex items-center bg-[#0B0D1D] border border-white/10 rounded-xl px-3 focus-within:border-purple-500">
              <Globe size={18} className="text-gray-500" />

              <input
                required
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setError("");
                }}
                placeholder="https://example.com"
                className="w-full bg-transparent p-3 text-white outline-none"
              />
            </div>

            {error && (
              <p className="text-red-400 text-xs mt-2">{error}</p>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-white/10 text-gray-300 rounded-xl py-3 hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex-1 bg-purple-600 text-white rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-purple-700"
            >
              <Plus size={18} />
              Add Website
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default AddWebsiteModal;
