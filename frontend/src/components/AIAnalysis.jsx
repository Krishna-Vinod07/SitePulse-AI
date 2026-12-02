
import { useEffect, useState } from "react";

import {
  BrainCircuit,
  AlertTriangle,
  Lightbulb,
  Sparkles,
  CheckCircle2,
  LoaderCircle,
  Wrench,
  Activity,
  ShieldAlert
} from "lucide-react";

import { getWebsiteAIAnalysis } from "../services/api";


// ==================================================
// FORMAT AI EXPLANATION INTO SECTIONS
// ==================================================

function parseExplanation(explanation) {
  const headings = [
    "WHAT HAPPENED?",
    "POSSIBLE CAUSES:",
    "POSSIBLE CAUSES",
    "RECOMMENDED ACTIONS:",
    "RECOMMENDED ACTIONS",
    "OVERALL ASSESSMENT:",
    "OVERALL ASSESSMENT"
  ];

  const escapedHeadings = headings.map(
    (heading) => heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  );

  const regex = new RegExp(
    `(${escapedHeadings.join("|")})`,
    "gi"
  );

  const parts = explanation.split(regex);

  const sections = [];
  let currentHeading = "";

  parts.forEach((part) => {
    const matchedHeading = headings.find(
      (heading) => heading.toLowerCase() === part.trim().toLowerCase()
    );

    if (matchedHeading) {
      currentHeading = matchedHeading.replace(":", "").replace("?", "");
    } else if (part.trim() && currentHeading) {
      sections.push({
        heading: currentHeading,
        content: part.trim()
      });

      currentHeading = "";
    }
  });

  if (sections.length === 0) {
    return [
      {
        heading: "AI ANALYSIS",
        content: explanation
      }
    ];
  }

  return sections;
}


// ==================================================
// FORMAT SECTION TITLES
// ==================================================

function getSectionIcon(heading) {
  if (heading.includes("POSSIBLE CAUSES")) {
    return <AlertTriangle size={15} className="text-yellow-400" />;
  }

  if (heading.includes("RECOMMENDED ACTIONS")) {
    return <Wrench size={15} className="text-purple-400" />;
  }

  if (heading.includes("OVERALL ASSESSMENT")) {
    return <Activity size={15} className="text-blue-400" />;
  }

  return <Lightbulb size={15} className="text-purple-300" />;
}


// ==================================================
// MAIN COMPONENT
// ==================================================

function AIAnalysis({ websites = [] }) {

  // Select every website that needs attention.
  // DOWN websites are displayed before SLOW websites.

  const issueWebsites = websites
    .filter(
      (site) =>
        site.status === "DOWN" || site.status === "SLOW"
    )
    .sort((a, b) => {
      if (a.status === "DOWN" && b.status !== "DOWN") return -1;
      if (a.status !== "DOWN" && b.status === "DOWN") return 1;
      return 0;
    });

  // Create a stable dependency based on current issue data.

  const issueSignature = issueWebsites
    .map(
      (site) =>
        `${site.id}-${site.status}-${site.response_time ?? site.responseTime ?? ""}`
    )
    .join("|");

  const [analysisData, setAnalysisData] = useState({});

  // ==================================================
  // FETCH AI ANALYSIS FOR EACH ISSUE WEBSITE
  // ==================================================

  useEffect(() => {

    let cancelled = false;

    if (issueWebsites.length === 0) {
      setAnalysisData({});
      return;
    }

    const fetchAllAnalyses = async () => {

      const initialState = {};

      issueWebsites.forEach((site) => {
        initialState[site.id] = {
          loading: true,
          explanation: "",
          error: ""
        };
      });

      setAnalysisData(initialState);

      // Each website gets its own independent AI request.

      await Promise.all(
        issueWebsites.map(async (site) => {

          try {

            const data = await getWebsiteAIAnalysis(site.id);

            if (!cancelled) {
              setAnalysisData((previous) => ({
                ...previous,
                [site.id]: {
                  loading: false,
                  explanation:
                    data.explanation || "No explanation was returned.",
                  error: ""
                }
              }));
            }

          } catch (error) {

            console.error(
              `AI analysis failed for ${site.name}:`,
              error
            );

            if (!cancelled) {
              setAnalysisData((previous) => ({
                ...previous,
                [site.id]: {
                  loading: false,
                  explanation: "",
                  error:
                    error.response?.data?.detail ||
                    "Unable to generate AI analysis. Please try again."
                }
              }));
            }
          }
        })
      );
    };

    fetchAllAnalyses();

    return () => {
      cancelled = true;
    };

  }, [issueSignature]);


  // ==================================================
  // COMPONENT UI
  // ==================================================

  return (
    <div className="h-full bg-gradient-to-br from-[#1D1938] via-[#171A32] to-[#15172C] border border-purple-500/20 rounded-2xl p-5 shadow-lg shadow-purple-950/10">

      {/* HEADER */}

      <div className="flex items-center justify-between mb-5">

        <div className="flex items-center gap-2">

          <div className="p-2 rounded-lg bg-purple-500/15">
            <BrainCircuit className="text-purple-400" size={20} />
          </div>

          <div>
            <h2 className="text-white font-semibold text-base">
              AI Issue Analysis
            </h2>

            <p className="text-gray-400 text-xs">
              Intelligent website diagnosis
            </p>
          </div>

        </div>

        <span className="flex items-center gap-1 text-xs text-purple-300 bg-purple-500/10 border border-purple-500/20 px-2 py-1 rounded-full">
          <Sparkles size={12} />
          Groq AI
        </span>

      </div>


      {/* ISSUE COUNT */}

      {issueWebsites.length > 0 && (
        <div className="flex items-center justify-between mb-4">

          <p className="text-gray-400 text-xs">
            Websites requiring attention
          </p>

          <span className="text-xs font-semibold text-purple-300 bg-purple-500/10 px-3 py-1 rounded-full">
            {issueWebsites.length} {issueWebsites.length === 1 ? "Issue" : "Issues"}
          </span>

        </div>
      )}


      {/* WEBSITE ANALYSIS CARDS */}

      {issueWebsites.length > 0 ? (

        <div className="grid grid-cols-1 2xl:grid-cols-2 gap-5">

          {issueWebsites.map((site) => {

            const result = analysisData[site.id] || {
              loading: true,
              explanation: "",
              error: ""
            };

            const isDown = site.status === "DOWN";

            const responseTime =
              site.response_time ?? site.responseTime;

            const sections = result.explanation
              ? parseExplanation(result.explanation)
              : [];

            return (

              <div
                key={site.id}
                className="border border-white/10 rounded-xl p-4 bg-black/10 space-y-4"
              >

                {/* WEBSITE INFORMATION */}

                <div className="flex items-center justify-between gap-3">

                  <div className="min-w-0">

                    <p className="text-white font-semibold truncate">
                      {site.name}
                    </p>

                    <p className="text-gray-400 text-xs truncate">
                      {site.url}
                    </p>

                  </div>

                  <span
                    className={`shrink-0 text-xs font-semibold px-3 py-1 rounded-full ${
                      isDown
                        ? "bg-red-500/15 text-red-400"
                        : "bg-yellow-500/15 text-yellow-400"
                    }`}
                  >
                    {site.status}
                  </span>

                </div>


                {/* AI EXPLANATION */}

                <div className="bg-[#101225]/80 rounded-xl p-4 border border-white/5">

                  <div className="flex items-center gap-2 mb-4">

                    <AlertTriangle
                      size={16}
                      className={isDown ? "text-red-400" : "text-yellow-400"}
                    />

                    <h3 className="text-sm text-white font-semibold">
                      AI Diagnosis
                    </h3>

                  </div>


                  {/* LOADING */}

                  {result.loading && (

                    <div className="flex items-center gap-2 text-gray-400 text-sm py-3">

                      <LoaderCircle
                        size={17}
                        className="animate-spin text-purple-400"
                      />

                      Analyzing {site.name} with Groq AI...

                    </div>

                  )}


                  {/* ERROR */}

                  {!result.loading && result.error && (

                    <div className="text-red-400 text-sm leading-6">
                      {result.error}
                    </div>

                  )}


                  {/* AI RESULT */}

                  {!result.loading && !result.error && (

                    <div className="space-y-4">

                      {sections.map((section, index) => (

                        <div key={index}>

                          <div className="flex items-center gap-2 mb-2">

                            {getSectionIcon(section.heading)}

                            <h4 className="text-purple-200 text-xs font-bold tracking-wide">
                              {section.heading}
                            </h4>

                          </div>

                          <p className="text-gray-300 text-sm leading-6 whitespace-pre-line">
                            {section.content}
                          </p>

                        </div>

                      ))}

                    </div>

                  )}

                </div>


                {/* MONITORING DETAILS */}

                <div className="bg-purple-500/10 border border-purple-500/15 rounded-xl p-3">

                  <div className="flex items-center gap-2 mb-2">

                    <Lightbulb
                      size={15}
                      className="text-purple-300"
                    />

                    <h3 className="text-purple-200 text-sm font-semibold">
                      Monitoring Details
                    </h3>

                  </div>

                  <div className="space-y-1">

                    <p className="text-gray-400 text-xs">
                      Response time:{" "}
                      {responseTime != null
                        ? `${responseTime} ms`
                        : "Unavailable"}
                    </p>

                    <p className="text-gray-400 text-xs">
                      Current status: {site.status}
                    </p>

                    <p className="text-gray-400 text-xs">
                      Analysis is based on the latest monitoring result.
                    </p>

                  </div>

                </div>

              </div>

            );

          })}

        </div>

      ) : (

        // ALL WEBSITES HEALTHY

        <div className="flex flex-col items-center justify-center text-center py-10">

          <CheckCircle2
            size={42}
            className="text-emerald-400 mb-3"
          />

          <h3 className="text-white font-semibold">
            All Websites Healthy
          </h3>

          <p className="text-gray-400 text-sm mt-2 max-w-xs leading-6">
            No slow or unavailable websites detected. SitePulse AI is
            monitoring all your websites.
          </p>

        </div>

      )}


      {/* FOOTER */}

      <div className="mt-5 pt-3 border-t border-white/5">

        <p className="text-gray-500 text-xs">
          AI-powered explanations by Groq · Individual website diagnosis
        </p>

      </div>

    </div>
  );
}

export default AIAnalysis;
