
import {
  Activity,
  LayoutDashboard,
  Globe,
  Bell,
  ChartNoAxesCombined,
  Settings,
  ChevronRight,
  ShieldCheck,
  Zap
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Monitors", icon: Globe },
  { name: "Alerts", icon: Bell },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Settings", icon: Settings },
];

function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="relative w-64 min-h-screen shrink-0 bg-[#101225] border-r border-white/[0.06] flex flex-col overflow-hidden">

      {/* ==================================
          ANIMATED PURPLE SIDEBAR BACKGROUND
      ================================== */}

      <div className="sidebar-ambient">

        {/* Ambient purple glow */}
        <div className="sidebar-glow" />

        {/* Flowing neon energy waves */}
        <svg
          className="sidebar-energy-lines"
          viewBox="0 0 300 350"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="energyGradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#7C3AED" stopOpacity="0" />
              <stop offset="30%" stopColor="#A855F7" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#E9D5FF" stopOpacity="1" />
              <stop offset="75%" stopColor="#A855F7" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path
            className="energy-line line-one"
            d="M-30 235 C35 145, 85 300, 150 220 S245 145, 330 225"
          />

          <path
            className="energy-line line-two"
            d="M-30 265 C35 175, 85 325, 150 250 S245 175, 330 255"
          />

          <path
            className="energy-line line-three"
            d="M-30 290 C35 205, 85 345, 150 275 S245 205, 330 285"
          />

        </svg>

        {/* Rising glowing bubbles */}
        <div className="energy-bubble bubble-one" />
        <div className="energy-bubble bubble-two" />
        <div className="energy-bubble bubble-three" />
        <div className="energy-bubble bubble-four" />
        <div className="energy-bubble bubble-five" />
        <div className="energy-bubble bubble-six" />

      </div>

      {/* Logo */}
      <div className="relative z-10 h-[88px] shrink-0 flex items-center px-6 gap-3 border-b border-white/[0.06]">

        <div className="bg-gradient-to-br from-purple-500 to-indigo-700 p-2.5 rounded-xl shadow-lg shadow-purple-900/40">
          <Activity
            size={23}
            className="text-white"
            strokeWidth={2.3}
          />
        </div>

        <div>
          <h1 className="text-white font-bold text-lg tracking-tight">
            SitePulse <span className="text-purple-400">AI</span>
          </h1>

          <p className="text-gray-500 text-[11px] tracking-wide mt-0.5">
            WEBSITE MONITORING
          </p>
        </div>

      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex-1 px-4 py-7">

        <p className="text-gray-600 text-[10px] font-semibold uppercase tracking-[2px] px-3 mb-5">
          Workspace
        </p>

        <div className="space-y-2">

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;

            return (
              <button
                key={item.name}
                onClick={() => setActivePage(item.name)}
                className={`group relative w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-purple-600/25 to-purple-500/5 text-purple-300 border border-purple-500/20 shadow-lg shadow-purple-950/10"
                    : "text-gray-400 border border-transparent hover:bg-white/[0.04] hover:text-white"
                }`}
              >

                <div className="flex items-center gap-3">

                  <Icon
                    size={19}
                    strokeWidth={isActive ? 2.2 : 1.8}
                    className={
                      isActive
                        ? "text-purple-400"
                        : "text-gray-500 group-hover:text-purple-300"
                    }
                  />

                  <span>{item.name}</span>

                </div>

                {isActive && (
                  <>
                    <span className="w-1 h-5 rounded-full bg-purple-400 absolute left-0 top-1/2 -translate-y-1/2" />

                    <ChevronRight
                      size={15}
                      className="text-purple-400"
                    />
                  </>
                )}

              </button>
            );
          })}

        </div>

      </nav>

      {/* Bottom System Status */}
      <div className="relative z-10 p-4 border-t border-white/[0.06]">

        <div className="bg-gradient-to-br from-[#1C2040]/90 to-[#171A32]/85 backdrop-blur-md border border-white/[0.08] rounded-xl p-4 shadow-lg shadow-purple-950/20">

          <div className="flex items-center justify-between mb-3">

            <div className="flex items-center gap-2">

              <div className="bg-emerald-500/10 p-1.5 rounded-lg">
                <ShieldCheck
                  size={16}
                  className="text-emerald-400"
                />
              </div>

              <span className="text-white text-xs font-semibold">
                System Status
              </span>

            </div>

            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />

          </div>

          <div className="flex items-center gap-2">

            <Zap
              size={13}
              className="text-emerald-400"
            />

            <p className="text-emerald-400 text-xs font-medium">
              All systems operational
            </p>

          </div>

          <p className="text-gray-500 text-[10px] mt-3">
            SitePulse AI Monitoring
          </p>

        </div>

      </div>

    </aside>
  );
}

export default Sidebar;
