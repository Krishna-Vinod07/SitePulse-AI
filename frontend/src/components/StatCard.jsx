
function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="group relative overflow-hidden bg-gradient-to-br from-[#1B1E39] to-[#171A32] border border-white/[0.06] rounded-2xl p-5 hover:border-purple-500/30 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-950/20 transition-all duration-300">

      {/* Subtle decorative glow */}
      <div className="absolute -top-10 -right-10 w-28 h-28 bg-purple-500/[0.06] rounded-full blur-2xl group-hover:bg-purple-500/[0.12] transition-all duration-300" />

      <div className="relative flex justify-between items-start gap-3">

        {/* Statistic information */}
        <div className="min-w-0">

          <p className="text-gray-400 text-xs sm:text-sm font-medium">
            {title}
          </p>

          <h2 className="text-white text-3xl lg:text-[34px] font-bold mt-3 tracking-tight">
            {value}
          </h2>

          <p className="text-gray-500 text-xs mt-2">
            {subtitle}
          </p>

        </div>

        {/* Icon */}
        <div className={`shrink-0 p-3.5 rounded-xl border border-white/5 ${color} group-hover:scale-110 transition-transform duration-300`}>
          {Icon && <Icon size={23} strokeWidth={2} />}
        </div>

      </div>

      {/* Bottom accent */}
      <div className="absolute bottom-0 left-5 right-5 h-px bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" />

    </div>
  );
}

export default StatCard;
