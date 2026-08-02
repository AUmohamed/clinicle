import {
  MOCK_NAV,
  MOCK_KPIS,
  MOCK_UTIL,
  SPARK_LINE,
  SPARK_AREA,
  SPARK_VIEWBOX,
} from './data';

/**
 * A drawing of the dashboard, not the dashboard. Every figure is fixed copy.
 *
 * The whole thing is aria-hidden and the section that holds it carries a real
 * text description instead: a screen reader gains nothing from twenty
 * disconnected numbers, and several of the labels inside sit at contrast
 * ratios that would be failures if they were real interface text rather than
 * parts of a picture.
 */
export default function DashboardMock() {
  return (
    <div
      aria-hidden="true"
      className="flex gap-3 rounded-[18px] bg-[linear-gradient(158deg,#DCEEEB_0%,#E9F5F2_48%,#D9EDE9_100%)] p-3 max-lg:h-auto lg:h-[452px] lg:overflow-hidden"
    >
      {/* Rail — dropped below lg so the working area keeps its detail on a phone. */}
      <div className="hidden w-[184px] shrink-0 flex-col gap-3.5 rounded-[20px] bg-[linear-gradient(168deg,#0B4A46_0%,#15756C_54%,#35AC9D_100%)] px-[11px] py-4 lg:flex">
        <div className="flex items-center gap-2.5 px-1.5">
          <div className="flex size-7 items-center justify-center rounded-[10px] bg-white/90 text-[11px] font-bold text-brand-deep">
            CD
          </div>
          <div>
            <div className="text-[12px] font-semibold text-white">Clinique Dar Es</div>
            <div className="text-[10px] text-white/70">Hydra, Alger</div>
          </div>
        </div>

        <div className="flex flex-col gap-[3px]">
          {MOCK_NAV.map((label, index) => (
            <div
              key={label}
              className={`rounded-[11px] px-2.5 py-2 text-[11.5px] ${
                index === 0
                  ? 'bg-white/95 font-semibold text-brand-deep'
                  : 'text-white/75'
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        <div className="mt-auto rounded-[14px] bg-white/15 p-[11px]">
          <div className="text-[10px] text-white/70">Today’s revenue</div>
          <div
            data-numeric
            className="mt-[3px] text-[16px] font-semibold text-white"
          >
            184 500 DA
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex-1 rounded-[11px] border border-line bg-white px-3 py-2 text-[11.5px] text-[#8AA6A2]">
            Search patients, doctors…
          </div>
          <div className="hidden rounded-[11px] border border-line bg-white px-3 py-2 text-[11.5px] text-ink sm:block">
            Admin
          </div>
          <div className="flex items-center gap-1.5 rounded-[11px] bg-brand px-3.5 py-2 text-[11.5px] font-medium text-white">
            <span className="lp-pulse size-1.5 rounded-full bg-[#8FD9CF]" />
            2 new bookings
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
          {MOCK_KPIS.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-[16px] border border-line-soft bg-white px-3.5 py-3"
            >
              <div className="text-[10.5px] text-faint">{kpi.label}</div>
              <div
                data-numeric
                data-lp-count={kpi.value}
                data-lp-count-suffix={kpi.suffix ?? ''}
                className="mt-[5px] text-[21px] font-semibold tracking-[-0.02em]"
              >
                {kpi.display}
              </div>
              <div
                className={`mt-1 text-[10.5px] ${
                  kpi.up ? 'text-lp-positive' : 'text-lp-amber'
                }`}
              >
                {kpi.delta}
              </div>
            </div>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 gap-3 xl:grid-cols-[1.55fr_1fr]">
          <div className="flex flex-col rounded-[18px] border border-line-soft bg-white p-4">
            <div className="flex items-baseline justify-between">
              <div className="text-[13px] font-semibold">Revenue · last 14 days</div>
              <div className="text-[11px] text-lp-positive">+12.4%</div>
            </div>
            <svg
              viewBox={SPARK_VIEWBOX}
              aria-hidden="true"
              preserveAspectRatio="none"
              className="mt-2.5 w-full flex-1 max-xl:h-[110px]"
            >
              <defs>
                <linearGradient id="lp-spark" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F7C74" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#0F7C74" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="38" x2="640" y2="38" stroke="#EDF6F4" />
              <line x1="0" y1="76" x2="640" y2="76" stroke="#EDF6F4" />
              <line x1="0" y1="114" x2="640" y2="114" stroke="#EDF6F4" />
              <path d={SPARK_AREA} fill="url(#lp-spark)" data-lp-spark-area />
              <path
                d={SPARK_LINE}
                fill="none"
                stroke="#0F7C74"
                strokeWidth="2.4"
                strokeLinejoin="round"
                strokeLinecap="round"
                data-lp-spark-line
              />
            </svg>
            <div className="mt-2 flex justify-between text-[9.5px] text-faint">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
          </div>

          <div className="flex min-h-0 flex-col gap-2.5 rounded-[18px] border border-line-soft bg-white p-4">
            <div className="text-[13px] font-semibold">Chair utilization</div>
            {MOCK_UTIL.map((doctor) => (
              <div key={doctor.name} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-lp-body">{doctor.name}</span>
                  <span data-numeric className="font-semibold">
                    {doctor.pct}%
                  </span>
                </div>
                <div className="h-[7px] overflow-hidden rounded-[4px] bg-line-soft">
                  <div
                    data-lp-bar
                    style={{
                      width: `${doctor.pct}%`,
                      background:
                        doctor.pct >= 75
                          ? '#0F7C74'
                          : doctor.pct >= 50
                            ? '#35AC9D'
                            : '#E8B04B',
                    }}
                    className="h-full origin-left rounded-[4px]"
                  />
                </div>
              </div>
            ))}
            <div className="mt-auto rounded-[12px] border border-lp-amber-line bg-lp-amber-tint p-2.5">
              <div className="text-[10.5px] text-lp-amber">Idle chair time today</div>
              <div className="mt-0.5 text-[14px] font-semibold text-[#7A5D1B]">
                3h 40m · ≈ 42 000 DA
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
