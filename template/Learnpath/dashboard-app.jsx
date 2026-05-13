/* Learnpath admin dashboard — layout shell + page content. */

const { useState, useMemo, useEffect } = React;

/* ------------------------------------------------------------------ DATA */
const NAV = [
  { group: "Umum", items: [
    { id: "dashboard",   label: "Dasbor",       icon: IconDashboard, badge: null },
    { id: "courses",     label: "Kursus",       icon: IconBook,      badge: "128" },
    { id: "students",    label: "Siswa",        icon: IconUsers,     badge: null },
    { id: "instructors", label: "Instruktur",   icon: IconCap,       badge: null },
  ]},
  { group: "Operasional", items: [
    { id: "enrollments", label: "Pendaftaran",  icon: IconList,      badge: "24" },
    { id: "payments",    label: "Pembayaran",   icon: IconWallet,    badge: null },
    { id: "certs",       label: "Sertifikat",   icon: IconBadge,     badge: null },
    { id: "reports",     label: "Laporan",      icon: IconChart,     badge: null },
  ]},
  { group: "Lain", items: [
    { id: "messages",    label: "Pesan",        icon: IconMessage,   badge: "3"  },
    { id: "settings",    label: "Pengaturan",   icon: IconCog,       badge: null },
  ]},
];

const KPIS = [
  {
    label: "Total Siswa", value: "18.426", delta: "+12,4%", up: true,
    sub: "vs 30 hari sebelumnya",
    spark: [12,14,13,17,16,19,18,22,21,24,23,26,28,27,30],
    color: "#12237D", tint: "bg-brand-50", text: "text-brand-600",
    icon: IconUsers,
  },
  {
    label: "Kursus Aktif", value: "128", delta: "+6 baru", up: true,
    sub: "minggu ini",
    spark: [4,5,5,6,7,6,7,8,9,8,9,10,11,10,12],
    color: "#0EA5A0", tint: "bg-teal-50", text: "text-teal-600",
    icon: IconBook,
  },
  {
    label: "Pendapatan", value: "Rp 482 Jt", delta: "+8,1%", up: true,
    sub: "MRR Mei 2026",
    spark: [22,25,24,28,26,30,29,33,32,36,34,38,37,40,42],
    color: "#7C3AED", tint: "bg-violet-50", text: "text-violet-600",
    icon: IconWallet,
  },
  {
    label: "Tingkat Selesai", value: "76,3%", delta: "-1,8%", up: false,
    sub: "Target 80%",
    spark: [70,72,71,74,73,75,76,78,77,78,77,76,77,76,76],
    color: "#F59E0B", tint: "bg-amber-50", text: "text-amber-600",
    icon: IconBadge,
  },
];

function buildSeries(n, base, amp, seed = 1) {
  const out = [];
  let v = base;
  for (let i = 0; i < n; i++) {
    v += (Math.sin(i * 0.5 + seed) + (i % 5 === 0 ? 1.2 : 0)) * amp - amp * 0.5;
    out.push(Math.max(20, Math.round(v + amp * Math.sin(i * 0.9 + seed))));
  }
  return out;
}

const SERIES_30 = {
  A: buildSeries(30, 320, 80, 1.4),
  B: buildSeries(30, 240, 60, 0.6),
  labels: Array.from({ length: 30 }, (_, i) => `${i+1} Mei`),
};
const SERIES_7 = {
  A: buildSeries(7, 380, 60, 2.1),
  B: buildSeries(7, 280, 40, 1.1),
  labels: ["Sen","Sel","Rab","Kam","Jum","Sab","Min"],
};
const SERIES_90 = {
  A: buildSeries(90, 280, 90, 3.3),
  B: buildSeries(90, 210, 70, 2.7),
  labels: Array.from({ length: 90 }, (_, i) => `H-${90-i}`),
};

const CATEGORIES = [
  { label: "Pengembangan Web",   value: 4820, color: "#12237D" },
  { label: "Data & AI",          value: 3140, color: "#5663C2" },
  { label: "Desain Produk",      value: 2210, color: "#0EA5A0" },
  { label: "Bisnis & Karier",    value: 1860, color: "#F59E0B" },
  { label: "Bahasa & Soft Skill",value: 1396, color: "#94A3B8" },
];

const COURSES = [
  { title: "Fullstack JavaScript dari Nol", cat: "Web Dev",   instr: "Ayu Pratiwi",    students: 1843, completion: 82, revenue: "Rp 92 Jt", status: "Aktif", cover: "from-brand-500 to-brand-700" },
  { title: "Machine Learning untuk Pemula", cat: "Data & AI", instr: "Reza Mahendra",  students: 1521, completion: 71, revenue: "Rp 76 Jt", status: "Aktif", cover: "from-violet-500 to-fuchsia-600" },
  { title: "UI/UX Foundations",             cat: "Desain",    instr: "Nadia Sari",     students: 1287, completion: 88, revenue: "Rp 64 Jt", status: "Aktif", cover: "from-teal-500 to-emerald-600" },
  { title: "Product Management 101",        cat: "Bisnis",    instr: "Bagas Wijaya",   students:  942, completion: 64, revenue: "Rp 48 Jt", status: "Aktif", cover: "from-amber-500 to-orange-600" },
  { title: "Bahasa Inggris untuk Karier",   cat: "Bahasa",    instr: "Sinta Larasati", students:  812, completion: 79, revenue: "Rp 32 Jt", status: "Draf",  cover: "from-rose-500 to-pink-600" },
];

const STUDENTS = [
  { name: "Rifqi Andika",   email: "rifqi@email.com",     plan: "Pro",   joined: "5 menit lalu",  online: true,  color: "from-brand-300 to-brand-500" },
  { name: "Maya Anggraini", email: "maya.a@email.com",    plan: "Basic", joined: "12 menit lalu", online: true,  color: "from-emerald-300 to-emerald-500" },
  { name: "Dimas Prabowo",  email: "dimas.p@email.com",   plan: "Pro",   joined: "1 jam lalu",    online: false, color: "from-amber-300 to-amber-500" },
  { name: "Kirana Putri",   email: "kirana@email.com",    plan: "Team",  joined: "2 jam lalu",    online: true,  color: "from-violet-300 to-violet-500" },
  { name: "Yoga Adi",       email: "yoga.adi@email.com",  plan: "Basic", joined: "3 jam lalu",    online: false, color: "from-rose-300 to-rose-500" },
];

const INSTRUCTORS = [
  { name: "Ayu Pratiwi",   role: "Senior Web Dev", students: 4820, rating: 4.9, color: "from-brand-400 to-brand-600" },
  { name: "Reza Mahendra", role: "ML Engineer",    students: 3140, rating: 4.8, color: "from-violet-400 to-fuchsia-600" },
  { name: "Nadia Sari",    role: "Product Designer", students: 2210, rating: 4.9, color: "from-teal-400 to-emerald-600" },
];

const TASKS = [
  { label: "Tinjau pengajuan kursus baru",  meta: "4 kursus",   done: false },
  { label: "Setujui penarikan dana instruktur", meta: "Rp 18,4 Jt", done: false },
  { label: "Balas tiket dukungan prioritas",meta: "7 tiket",    done: false },
  { label: "Publikasi pengumuman cohort Juni", meta: "Draf siap", done: true  },
];

const COHORTS = [
  { name: "Cohort Bootcamp Frontend #14", date: "20 Mei 2026", time: "19:00 WIB", seats: "32 / 40",   pct: 80, color: "bg-brand-600" },
  { name: "Workshop Prompt Engineering",  date: "22 Mei 2026", time: "20:00 WIB", seats: "78 / 120",  pct: 65, color: "bg-violet-600" },
  { name: "Live Q&A Data Career Path",    date: "25 Mei 2026", time: "19:30 WIB", seats: "210 / 300", pct: 70, color: "bg-emerald-600" },
];

/* ------------------------------------------------------------------ SIDEBAR */
function Sidebar({ active, setActive, mobileOpen, onCloseMobile, collapsed, onToggleCollapse }) {
  const labelHidden = collapsed ? "lg:hidden" : "";
  return (
    <>
      {/* mobile scrim */}
      <div onClick={onCloseMobile}
           className={"lg:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 transition " +
             (mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none")} />

      <aside data-screen-label="Sidebar" className={
          "fixed lg:sticky top-0 left-0 z-40 h-screen shrink-0 " +
          "bg-white ring-1 ring-slate-200/70 lg:ring-0 lg:border-r lg:border-slate-200/70 " +
          "flex flex-col transition-[width,transform] duration-300 ease-out " +
          (collapsed ? "lg:w-[76px] " : "lg:w-[260px] ") +
          "w-[260px] " +
          (mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0")
        }>
        {/* brand */}
        <div className={"flex items-center h-[68px] border-b border-slate-100 " + (collapsed ? "lg:justify-center lg:px-0 px-5 gap-2.5" : "px-5 gap-2.5")}>
          <div className="grid place-items-center size-9 rounded-xl bg-brand-600 text-white shrink-0">
            <LogoMark className="size-5" />
          </div>
          <div className={"leading-tight " + labelHidden}>
            <div className="font-extrabold text-[17px] text-slate-900 tracking-tight">Learnpath</div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">Admin Console</div>
          </div>
        </div>

        {/* desktop collapse handle on the edge */}
        <button
          onClick={onToggleCollapse}
          title={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          className="hidden lg:grid place-items-center absolute -right-3 top-[58px] size-6 rounded-full bg-white ring-1 ring-slate-200 text-slate-500 hover:text-brand-600 hover:ring-brand-300 transition shadow-sm z-10">
          {collapsed ? <IconChevR size={12}/> : <IconChevL size={12}/>}
        </button>

        {/* nav */}
        <nav className={"flex-1 overflow-y-auto overflow-x-hidden py-4 space-y-5 " + (collapsed ? "lg:px-2 px-3" : "px-3")}>
          {NAV.map((g) => (
            <div key={g.group}>
              <div className={"px-3 text-[10px] font-semibold tracking-[0.18em] uppercase text-slate-400 mb-2 " + labelHidden}>
                {g.group}
              </div>
              {collapsed && <div className="hidden lg:block h-px bg-slate-100 mx-2 mb-2"/>}
              <ul className="space-y-0.5">
                {g.items.map((it) => {
                  const Icn = it.icon;
                  const is = active === it.id;
                  return (
                    <li key={it.id} className="relative group/item">
                      <button
                        onClick={() => { setActive(it.id); onCloseMobile(); }}
                        title={collapsed ? it.label : ""}
                        className={
                          "w-full flex items-center rounded-xl text-[14px] font-medium transition " +
                          (collapsed ? "lg:justify-center lg:px-0 lg:py-2.5 px-3 py-2.5 gap-3 " : "px-3 py-2.5 gap-3 ") +
                          (is
                            ? "bg-brand-600 text-white shadow-[0_8px_18px_-10px_rgba(18,35,125,0.6)]"
                            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900")
                        }
                      >
                        <span className="relative shrink-0">
                          <Icn size={18} className={is ? "text-white" : "text-slate-400 group-hover/item:text-brand-600"} />
                          {it.badge && collapsed && (
                            <span className="hidden lg:block absolute -top-1.5 -right-2 text-[9px] font-bold px-1 py-px rounded-md bg-brand-600 text-white ring-2 ring-white">
                              {it.badge}
                            </span>
                          )}
                        </span>
                        <span className={"flex-1 text-left " + labelHidden}>{it.label}</span>
                        {it.badge && (
                          <span className={
                            "text-[10px] font-bold px-1.5 py-0.5 rounded-md " + labelHidden + " " +
                            (is ? "bg-white/20 text-white" : "bg-brand-50 text-brand-600")
                          }>{it.badge}</span>
                        )}
                      </button>
                      {/* tooltip when collapsed */}
                      {collapsed && (
                        <span className="hidden lg:block pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50 whitespace-nowrap rounded-lg bg-slate-900 text-white text-[12px] font-medium px-2.5 py-1.5 opacity-0 group-hover/item:opacity-100 transition shadow-lg">
                          {it.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* upsell card — hidden when collapsed */}
        <div className={"p-3 " + labelHidden}>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-white p-4">
            <div className="absolute -right-10 -top-10 size-28 rounded-full bg-white/10 blur-xl" />
            <div className="absolute right-3 top-3 text-white/40"><IconSparkle size={20}/></div>
            <div className="relative">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-white/15 rounded-full px-2 py-0.5">
                <span className="size-1.5 rounded-full bg-emerald-300"/> Baru
              </div>
              <div className="mt-2 font-bold text-[15px] leading-snug pr-6">Aktifkan AI Tutor untuk semua kursus</div>
              <button className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold bg-white text-brand-700 rounded-lg px-2.5 py-1.5 hover:bg-brand-50 transition">
                Pelajari <IconChevR size={12}/>
              </button>
            </div>
          </div>
        </div>

        {/* profile footer */}
        <div className={"border-t border-slate-100 p-3 flex items-center gap-3 " + (collapsed ? "lg:justify-center" : "")}>
          <div className="relative shrink-0">
            <div className="size-9 rounded-full bg-gradient-to-br from-brand-300 to-brand-600 grid place-items-center text-white font-bold text-sm">AR</div>
            <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-500 ring-2 ring-white"/>
          </div>
          <div className={"flex-1 leading-tight min-w-0 " + labelHidden}>
            <div className="text-[13px] font-semibold text-slate-900 truncate">Arini Ramadhani</div>
            <div className="text-[11px] text-slate-500 truncate">admin@learnpath.id</div>
          </div>
          <a href="Login.html" title="Keluar"
             className={"size-8 grid place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-rose-500 transition " + labelHidden}>
            <IconLogout size={16}/>
          </a>
        </div>
      </aside>
    </>
  );
}

/* ------------------------------------------------------------------ TOPBAR */
function Topbar({ onOpenMobile, onToggleCollapse, collapsed }) {
  return (
    <header className="sticky top-0 z-20 bg-surface/85 backdrop-blur supports-[backdrop-filter]:bg-surface/70">
      <div className="flex items-center gap-3 px-5 lg:px-8 h-[68px] border-b border-slate-200/70">
        {/* mobile menu */}
        <button onClick={onOpenMobile} className="lg:hidden size-10 grid place-items-center rounded-xl ring-1 ring-slate-200 bg-white hover:bg-slate-50">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
        {/* desktop sidebar toggle */}
        <button onClick={onToggleCollapse} title="Toggle sidebar"
                className="hidden lg:grid place-items-center size-10 rounded-xl ring-1 ring-slate-200 bg-white hover:bg-slate-50 text-slate-600">
          <IconPanel size={18}/>
        </button>

        {/* breadcrumb */}
        <div className="hidden md:flex items-center gap-1.5 text-[12.5px] text-slate-500">
          <span>Beranda</span>
          <IconChevR size={12} className="text-slate-300"/>
          <span className="text-slate-900 font-semibold">Dasbor</span>
        </div>

        <div className="flex-1"/>

        {/* search */}
        <div className="hidden md:flex items-center gap-2 rounded-xl bg-white ring-1 ring-slate-200 px-3.5 py-2.5 w-[320px] focus-within:ring-2 focus-within:ring-brand-600 transition">
          <IconSearch size={18} className="text-slate-400"/>
          <input placeholder="Cari kursus, siswa…" className="flex-1 bg-transparent outline-none text-[13.5px] placeholder:text-slate-400 min-w-0"/>
          <span className="text-[10px] font-semibold text-slate-400 ring-1 ring-slate-200 rounded px-1.5 py-0.5">⌘K</span>
        </div>

        {/* actions */}
        <div className="flex items-center gap-2">
          <IconBtn title="Mode terang"><IconSun size={18}/></IconBtn>
          <IconBtn title="Bantuan" className="hidden sm:grid"><IconHelp size={18}/></IconBtn>
          <button className="relative size-10 grid place-items-center rounded-xl bg-white ring-1 ring-slate-200 hover:bg-slate-50 text-slate-600">
            <IconBell size={18}/>
            <span className="absolute top-2 right-2.5 size-2 rounded-full bg-rose-500 ring-2 ring-white"/>
          </button>
          <div className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-slate-200">
            <div className="size-9 rounded-full bg-gradient-to-br from-brand-300 to-brand-600 grid place-items-center text-white font-bold text-[12px]">AR</div>
            <div className="hidden lg:block leading-tight">
              <div className="text-[13px] font-semibold text-slate-900">Arini R.</div>
              <div className="text-[11px] text-slate-500">Super Admin</div>
            </div>
            <IconChevron size={16} className="text-slate-400"/>
          </div>
        </div>
      </div>
    </header>
  );
}
function IconBtn({ children, title, className = "" }) {
  return (
    <button title={title} className={"size-10 grid place-items-center rounded-xl bg-white ring-1 ring-slate-200 hover:bg-slate-50 text-slate-600 " + className}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ HERO */
function Hero() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 text-white">
      {/* decorative shapes */}
      <div className="absolute inset-0 opacity-[0.15]" aria-hidden="true">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 320" preserveAspectRatio="none">
          <defs>
            <pattern id="hp" width="32" height="32" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#ffffff"/>
            </pattern>
          </defs>
          <rect width="800" height="320" fill="url(#hp)"/>
        </svg>
      </div>
      <div className="absolute -right-16 -top-20 size-72 rounded-full bg-white/10 blur-3xl" aria-hidden="true"/>
      <div className="absolute -right-32 -bottom-24 size-80 rounded-full bg-brand-300/30 blur-3xl" aria-hidden="true"/>

      <div className="relative p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-8 items-center">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] bg-white/15 backdrop-blur ring-1 ring-white/20 rounded-full px-2.5 py-1">
            <IconSparkle size={12}/> AI Insight · Kamis, 14 Mei 2026
          </div>
          <h1 className="mt-3 text-[26px] sm:text-[32px] lg:text-[36px] font-extrabold tracking-tight leading-tight">
            Selamat pagi, Arini 👋
          </h1>
          <p className="mt-2 text-[14.5px] sm:text-[15px] text-white/80 max-w-xl text-pretty">
            Pendaftaran <span className="font-semibold text-white">naik 18%</span> minggu ini — terutama dari kategori <span className="font-semibold text-white">Data &amp; AI</span>. Pertimbangkan jadwal cohort tambahan di bulan Juni.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button className="inline-flex items-center gap-1.5 text-[13px] font-semibold rounded-xl bg-white text-brand-700 hover:bg-brand-50 px-3.5 py-2.5 shadow-sm">
              <IconPlus size={14}/> Tambah Kursus
            </button>
            <button className="inline-flex items-center gap-1.5 text-[13px] font-semibold rounded-xl bg-white/10 hover:bg-white/15 ring-1 ring-white/20 text-white px-3.5 py-2.5">
              <IconBolt size={14}/> Lihat rekomendasi
            </button>
            <button className="inline-flex items-center gap-1.5 text-[13px] font-semibold rounded-xl hover:bg-white/10 text-white/90 px-3 py-2.5">
              <IconFilter size={14}/> Filter periode
            </button>
          </div>
        </div>

        {/* right stats */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:min-w-[320px]">
          <HeroStat label="Pertumbuhan" value="+18,2%" trend="vs minggu lalu" pct={72}/>
          <HeroStat label="Retensi 30H"  value="84,7%" trend="target 85%"     pct={84}/>
          <HeroStat label="Pendaftaran"  value="1.284" trend="hari ini"        pct={56} accent/>
          <HeroStat label="Sesi live"    value="12"    trend="minggu ini"      pct={40} accent/>
        </div>
      </div>
    </section>
  );
}
function HeroStat({ label, value, trend, pct, accent = false }) {
  return (
    <div className="rounded-2xl bg-white/10 ring-1 ring-white/15 backdrop-blur p-3.5">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/70">{label}</div>
      <div className="mt-1 text-[20px] font-extrabold tracking-tight">{value}</div>
      <div className="mt-2 h-1 rounded-full bg-white/15 overflow-hidden">
        <div className={"h-full rounded-full " + (accent ? "bg-emerald-300" : "bg-white")} style={{ width: `${pct}%` }}/>
      </div>
      <div className="mt-1.5 text-[11px] text-white/60">{trend}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ KPI CARD */
function KpiCard({ k }) {
  const Icn = k.icon;
  return (
    <div className="group relative rounded-2xl bg-card ring-1 ring-slate-200/70 p-5 hover:ring-slate-300 hover:-translate-y-0.5 transition-all duration-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between">
        <div className={"size-11 rounded-xl grid place-items-center " + k.tint + " " + k.text}>
          <Icn size={20}/>
        </div>
        <span className={
          "inline-flex items-center gap-0.5 text-[11.5px] font-bold rounded-full px-2 py-1 " +
          (k.up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")
        }>
          {k.up ? <IconArrowUp size={11}/> : <IconArrowDn size={11}/>} {k.delta}
        </span>
      </div>
      <div className="mt-4 text-[12.5px] text-slate-500">{k.label}</div>
      <div className="mt-0.5 text-[28px] font-extrabold text-slate-900 tracking-tight tabular-nums">{k.value}</div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="text-[11px] text-slate-400">{k.sub}</div>
        <Spark data={k.spark} color={k.color}/>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ ACTIVITY CARD */
function ActivityCard() {
  const [range, setRange] = useState("30H");
  const data = range === "7H" ? SERIES_7 : range === "90H" ? SERIES_90 : SERIES_30;
  const total = data.A.reduce((a, b) => a + b, 0);
  const peak  = Math.max(...data.A);
  const avg   = Math.round(total / data.A.length);
  return (
    <div className="rounded-2xl bg-card ring-1 ring-slate-200/70 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[15px] font-bold text-slate-900">Aktivitas Pembelajaran</div>
          <div className="text-[12.5px] text-slate-500 mt-0.5">Jumlah sesi belajar harian</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-3 text-[12px] text-slate-500">
            <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-brand-600"/>Periode ini</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-slate-400"/>Periode lalu</span>
          </div>
          <div className="flex rounded-lg bg-slate-100 p-0.5 text-[12px] font-semibold">
            {["7H","30H","90H"].map(r => (
              <button key={r} onClick={() => setRange(r)}
                className={"px-2.5 py-1 rounded-md transition " + (range === r ? "bg-white text-brand-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* mini stats */}
      <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-4">
        <StatPill label="Total sesi"    value={total.toLocaleString('id-ID')} accent="text-brand-700"/>
        <StatPill label="Puncak harian" value={peak.toLocaleString('id-ID')}  accent="text-emerald-700"/>
        <StatPill label="Rata-rata"     value={avg.toLocaleString('id-ID')}   accent="text-violet-700"/>
      </div>

      <div className="mt-4">
        <ActivityChart seriesA={data.A} seriesB={data.B} labels={data.labels} />
      </div>
    </div>
  );
}
function StatPill({ label, value, accent }) {
  return (
    <div className="rounded-xl bg-slate-50/70 ring-1 ring-slate-100 px-3 py-2.5">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</div>
      <div className={"mt-0.5 text-[18px] font-extrabold tabular-nums " + accent}>{value}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ CATEGORY CARD */
function CategoryCard() {
  const total = CATEGORIES.reduce((a, c) => a + c.value, 0);
  return (
    <div className="rounded-2xl bg-card ring-1 ring-slate-200/70 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[15px] font-bold text-slate-900">Distribusi Kategori</div>
          <div className="text-[12.5px] text-slate-500 mt-0.5">Pendaftaran 30 hari terakhir</div>
        </div>
        <button className="text-[12px] font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
          Detail <IconUpRight size={12}/>
        </button>
      </div>
      <div className="mt-4 grid place-items-center">
        <Donut segments={CATEGORIES} total={total} />
      </div>
      <ul className="mt-4 space-y-2.5">
        {CATEGORIES.map((c) => (
          <li key={c.label} className="flex items-center gap-3 text-[13px]">
            <span className="size-2.5 rounded-full shrink-0" style={{ background: c.color }}/>
            <span className="flex-1 text-slate-700 truncate">{c.label}</span>
            <span className="text-slate-500 tabular-nums">{c.value.toLocaleString('id-ID')}</span>
            <span className="text-slate-400 text-[12px] tabular-nums w-10 text-right">{Math.round(c.value/total*100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ COURSES TABLE */
function CoursesCard() {
  const [tab, setTab] = useState("Semua");
  return (
    <div className="rounded-2xl bg-card ring-1 ring-slate-200/70 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[15px] font-bold text-slate-900">Kursus Terpopuler</div>
          <div className="text-[12.5px] text-slate-500 mt-0.5">Berdasarkan jumlah siswa &amp; penyelesaian</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-slate-100 p-0.5 text-[12px] font-semibold">
            {["Semua","Web","Data","Desain"].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={"px-2.5 py-1 rounded-md transition " + (tab === t ? "bg-white text-brand-700 shadow-sm" : "text-slate-500 hover:text-slate-700")}>
                {t}
              </button>
            ))}
          </div>
          <button className="inline-flex items-center gap-1.5 text-[12px] font-semibold rounded-lg ring-1 ring-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-slate-600">
            <IconDownload size={13}/> Ekspor
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 bg-slate-50/60">
              <th className="font-semibold px-5 py-3 w-10">#</th>
              <th className="font-semibold px-5 py-3">Kursus</th>
              <th className="font-semibold px-5 py-3">Instruktur</th>
              <th className="font-semibold px-5 py-3">Siswa</th>
              <th className="font-semibold px-5 py-3 w-[200px]">Penyelesaian</th>
              <th className="font-semibold px-5 py-3">Pendapatan</th>
              <th className="font-semibold px-5 py-3">Status</th>
              <th className="font-semibold px-5 py-3 w-12"/>
            </tr>
          </thead>
          <tbody>
            {COURSES.map((c, i) => (
              <tr key={i} className="border-t border-slate-100 hover:bg-slate-50/50 transition">
                <td className="px-5 py-4 text-slate-400 font-semibold tabular-nums">{String(i+1).padStart(2,'0')}</td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className={"size-10 rounded-xl grid place-items-center text-white font-bold bg-gradient-to-br shrink-0 " + c.cover}>
                      {c.title[0]}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 truncate max-w-[260px]">{c.title}</div>
                      <div className="text-[11.5px] text-slate-500 inline-flex items-center gap-1.5">
                        <span className="inline-block size-1.5 rounded-full bg-slate-300"/>{c.cat}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-slate-700">{c.instr}</td>
                <td className="px-5 py-4 text-slate-700 tabular-nums">{c.students.toLocaleString('id-ID')}</td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <ProgressBar value={c.completion}/>
                    <span className="text-[12px] font-semibold text-slate-700 tabular-nums w-9 text-right">{c.completion}%</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-slate-900 font-semibold tabular-nums">{c.revenue}</td>
                <td className="px-5 py-4">
                  <span className={
                    "inline-flex items-center gap-1.5 text-[11.5px] font-semibold rounded-full px-2 py-0.5 " +
                    (c.status === "Aktif" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700")
                  }>
                    <span className={"size-1.5 rounded-full " + (c.status === "Aktif" ? "bg-emerald-500" : "bg-amber-500")}/>
                    {c.status}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <button className="size-8 grid place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                    <IconDot size={16}/>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-5 py-3.5 flex items-center justify-between text-[12px] text-slate-500 border-t border-slate-100">
        <div>Menampilkan <span className="font-semibold text-slate-700">5</span> dari 128 kursus</div>
        <a href="#" className="font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
          Lihat semua <IconChevR size={12}/>
        </a>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ STUDENTS LIST */
function StudentsCard() {
  return (
    <div className="rounded-2xl bg-card ring-1 ring-slate-200/70 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[15px] font-bold text-slate-900">Siswa Baru</div>
          <div className="text-[12.5px] text-slate-500 mt-0.5">5 pendaftar terakhir</div>
        </div>
        <a href="#" className="text-[12px] font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
          Lihat semua <IconChevR size={12}/>
        </a>
      </div>
      <ul className="mt-4 space-y-1">
        {STUDENTS.map((s) => (
          <li key={s.email} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-slate-50 transition">
            <div className="relative shrink-0">
              <div className={"size-10 rounded-full grid place-items-center text-white font-bold text-[12px] bg-gradient-to-br " + s.color}>
                {s.name.split(" ").map(p => p[0]).slice(0,2).join("")}
              </div>
              {s.online && <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-500 ring-2 ring-white"/>}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-semibold text-slate-900 truncate">{s.name}</div>
              <div className="text-[11.5px] text-slate-500 truncate">{s.email}</div>
            </div>
            <div className="text-right shrink-0">
              <div className={
                "inline-flex items-center gap-1 text-[11px] font-bold rounded-md px-1.5 py-0.5 " +
                (s.plan === "Pro" ? "bg-brand-50 text-brand-600" :
                 s.plan === "Team" ? "bg-violet-50 text-violet-600" :
                                     "bg-slate-100 text-slate-600")
              }>{s.plan}</div>
              <div className="text-[10.5px] text-slate-400 mt-0.5">{s.joined}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ TASKS CARD */
function TasksCard() {
  const [tasks, setTasks] = useState(TASKS);
  function toggle(i) {
    setTasks(ts => ts.map((t, idx) => idx === i ? { ...t, done: !t.done } : t));
  }
  const done = tasks.filter(t => t.done).length;
  return (
    <div className="rounded-2xl bg-card ring-1 ring-slate-200/70 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[15px] font-bold text-slate-900">Tugas Hari Ini</div>
          <div className="text-[12.5px] text-slate-500 mt-0.5">{done} dari {tasks.length} selesai</div>
        </div>
        <button className="size-8 grid place-items-center rounded-lg text-brand-600 bg-brand-50 hover:bg-brand-100">
          <IconPlus size={16}/>
        </button>
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700 transition-all" style={{ width: `${(done/tasks.length)*100}%` }}/>
      </div>
      <ul className="mt-4 space-y-1">
        {tasks.map((t, i) => (
          <li key={i}>
            <button onClick={() => toggle(i)} className="w-full flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-slate-50 transition text-left">
              <span className={
                "size-5 rounded-md grid place-items-center ring-1 transition shrink-0 " +
                (t.done ? "bg-brand-600 ring-brand-600 text-white" : "bg-white ring-slate-300")
              }>
                {t.done && <IconCheckSm size={12}/>}
              </span>
              <span className={"flex-1 text-[13.5px] " + (t.done ? "line-through text-slate-400" : "text-slate-800")}>{t.label}</span>
              <span className="text-[11.5px] text-slate-400">{t.meta}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ COHORTS CARD */
function CohortsCard() {
  return (
    <div className="rounded-2xl bg-card ring-1 ring-slate-200/70 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[15px] font-bold text-slate-900">Sesi Mendatang</div>
          <div className="text-[12.5px] text-slate-500 mt-0.5">Cohort dan workshop live</div>
        </div>
        <a href="#" className="text-[12px] font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
          Kalender <IconUpRight size={12}/>
        </a>
      </div>
      <ul className="mt-4 space-y-2.5">
        {COHORTS.map((c, i) => (
          <li key={i} className="rounded-xl ring-1 ring-slate-100 hover:ring-slate-200 p-3 transition">
            <div className="flex items-center gap-3">
              <div className={"size-11 rounded-xl text-white grid place-items-center shrink-0 " + c.color}>
                <IconClock size={18}/>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-semibold text-slate-900 truncate">{c.name}</div>
                <div className="text-[11.5px] text-slate-500">{c.date} · {c.time}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[12px] font-semibold text-slate-700 tabular-nums">{c.seats}</div>
                <div className="text-[10.5px] text-slate-400 uppercase tracking-wider">Terisi</div>
              </div>
            </div>
            <div className="mt-3"><ProgressBar value={c.pct} color={c.color.includes('brand') ? '#12237D' : c.color.includes('violet') ? '#7C3AED' : '#10B981'} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ INSTRUCTORS CARD */
function InstructorsCard() {
  return (
    <div className="rounded-2xl bg-card ring-1 ring-slate-200/70 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[15px] font-bold text-slate-900">Instruktur Terbaik</div>
          <div className="text-[12.5px] text-slate-500 mt-0.5">Rating &amp; jumlah siswa bulan ini</div>
        </div>
        <a href="#" className="text-[12px] font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
          Semua <IconChevR size={12}/>
        </a>
      </div>
      <ul className="mt-4 space-y-2">
        {INSTRUCTORS.map((p, i) => (
          <li key={p.name} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-slate-50 transition">
            <div className="relative shrink-0">
              <div className={"size-11 rounded-xl grid place-items-center text-white font-bold bg-gradient-to-br " + p.color}>
                {p.name.split(" ").map(s => s[0]).slice(0,2).join("")}
              </div>
              <div className="absolute -top-1.5 -left-1.5 size-5 rounded-full bg-white ring-1 ring-slate-200 grid place-items-center text-[10px] font-bold text-slate-700">{i+1}</div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[13.5px] font-semibold text-slate-900 truncate">{p.name}</div>
              <div className="text-[11.5px] text-slate-500 truncate">{p.role}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[13px] font-bold text-slate-900 tabular-nums">{p.students.toLocaleString('id-ID')}</div>
              <div className="inline-flex items-center gap-0.5 text-[11px] text-amber-600 font-semibold">
                <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path d="M12 2 15 9l7 .8-5.2 4.9L18.2 22 12 18 5.8 22l1.4-7.3L2 9.8 9 9z"/></svg>
                {p.rating}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ PAGE */
function DashboardPage() {
  return (
    <div className="space-y-5">
      <Hero/>

      {/* KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {KPIS.map((k) => <KpiCard key={k.label} k={k}/>)}
      </section>

      {/* charts row */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2"><ActivityCard/></div>
        <CategoryCard/>
      </section>

      {/* table + side col */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2"><CoursesCard/></div>
        <StudentsCard/>
      </section>

      {/* tasks + instructors + cohorts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        <TasksCard/>
        <InstructorsCard/>
        <CohortsCard/>
      </section>

      {/* footer */}
      <div className="pt-2 pb-1 text-center text-[12px] text-slate-400">
        © 2026 Learnpath · Admin v2.4 · <a href="#" className="hover:text-brand-600">Catatan rilis</a>
      </div>
    </div>
  );
}

/* placeholder for non-dashboard routes so sidebar nav has somewhere to go */
function PlaceholderPage({ title }) {
  return (
    <div className="rounded-2xl bg-card ring-1 ring-slate-200/70 p-10 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="mx-auto size-14 rounded-2xl bg-brand-50 text-brand-600 grid place-items-center">
        <IconBook size={22}/>
      </div>
      <h2 className="mt-4 text-xl font-bold text-slate-900">Halaman {title}</h2>
      <p className="mt-1 text-slate-500 text-[14px]">Bagian ini bisa dibangun selanjutnya. Klik <span className="font-semibold text-brand-600">Dasbor</span> di sidebar untuk kembali.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ APP */
function App() {
  const [active, setActive] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem("lp_sb_collapsed") === "1"; } catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem("lp_sb_collapsed", collapsed ? "1" : "0"); } catch {}
  }, [collapsed]);

  const item = NAV.flatMap(g => g.items).find(i => i.id === active);

  return (
    <div className="min-h-screen flex">
      <Sidebar
        active={active} setActive={setActive}
        mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)}
        collapsed={collapsed} onToggleCollapse={() => setCollapsed(c => !c)}
      />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar
          onOpenMobile={() => setMobileOpen(true)}
          onToggleCollapse={() => setCollapsed(c => !c)}
          collapsed={collapsed}
        />
        <main data-screen-label="Main" className="flex-1 px-5 lg:px-8 py-6">
          {active === "dashboard" ? <DashboardPage/> : <PlaceholderPage title={item?.label}/>}
        </main>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
