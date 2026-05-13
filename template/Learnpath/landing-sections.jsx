/* Learnpath landing page — sections. */

const { useState } = React;

/* tiny icons specific to the landing */
const ArrowR = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>
  </svg>
);
const Star = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M12 2 15 9l7 .8-5.2 4.9L18.2 22 12 18 5.8 22l1.4-7.3L2 9.8 9 9z"/>
  </svg>
);
const PlayFill = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M7 5v14l12-7L7 5Z"/></svg>
);

/* ============================================================ NAV */
function Nav() {
  const [open, setOpen] = useState(false);
  const links = [
    { href: "#features", label: "Fitur" },
    { href: "#how",      label: "Cara Kerja" },
    { href: "#courses",  label: "Kursus" },
    { href: "#pricing",  label: "Harga" },
    { href: "#faq",      label: "FAQ" },
  ];
  return (
    <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur supports-[backdrop-filter]:bg-surface/65 border-b border-slate-200/60">
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8 h-[76px] flex items-center gap-6">
        <a href="#" className="flex items-center gap-2.5 shrink-0 relative z-10">
          <span className="grid place-items-center size-9 rounded-xl bg-brand-600 text-white">
            <LogoMark className="size-5"/>
          </span>
          <span className="font-extrabold text-[17px] tracking-tight text-slate-900">Learnpath</span>
        </a>

        {/* center menu */}
        <nav className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-1 bg-white/70 backdrop-blur ring-1 ring-slate-200/70 rounded-full px-2 py-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-[13.5px] font-medium text-slate-600 hover:text-brand-600 hover:bg-brand-50 rounded-full px-3.5 py-1.5 transition">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex-1"/>

        <div className="hidden sm:flex items-center gap-2 relative z-10">
          <a href="Login.html" className="text-[14px] font-semibold text-slate-700 hover:text-brand-600 rounded-lg px-3 py-2 transition">Masuk</a>
          <a href="Login.html" className="inline-flex items-center gap-1.5 text-[14px] font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 shadow-[0_8px_18px_-10px_rgba(18,35,125,0.6)] transition">
            Mulai gratis <ArrowR width="14" height="14"/>
          </a>
        </div>

        <button onClick={() => setOpen(o => !o)} className="sm:hidden size-10 grid place-items-center rounded-xl ring-1 ring-slate-200 bg-white">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="m6 6 12 12M18 6 6 18"/> : <path d="M4 6h16M4 12h16M4 18h16"/>}
          </svg>
        </button>
      </div>

      {open && (
        <div className="sm:hidden border-t border-slate-200/60 bg-white px-5 py-4 space-y-1">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-2 text-[14px] font-medium text-slate-700">{l.label}</a>
          ))}
          <div className="flex gap-2 pt-3">
            <a href="Login.html" className="flex-1 text-center text-[14px] font-semibold rounded-xl ring-1 ring-slate-200 py-2.5">Masuk</a>
            <a href="Login.html" className="flex-1 text-center text-[14px] font-semibold rounded-xl bg-brand-600 text-white py-2.5">Mulai gratis</a>
          </div>
        </div>
      )}
    </header>
  );
}

/* ============================================================ HERO MOCK
   A stylized "course player" frame used as the hero illustration. */
function HeroMock() {
  return (
    <div className="relative w-full max-w-[540px] mx-auto">
      {/* main card */}
      <div className="relative rounded-3xl bg-white ring-1 ring-slate-200/70 shadow-[0_24px_60px_-24px_rgba(18,35,125,0.35)] p-5 sm:p-6 z-10">
        {/* card header */}
        <div className="flex items-center gap-3">
          <div className="size-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 grid place-items-center text-white">
            <IconBook size={18}/>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-bold text-slate-900 truncate">Fullstack JavaScript dari Nol</div>
            <div className="text-[11.5px] text-slate-500">Modul 3 dari 8 · Ayu Pratiwi</div>
          </div>
          <span className="text-[10.5px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 rounded-full px-2 py-0.5">Live</span>
        </div>

        {/* video */}
        <div className="relative mt-4 aspect-[16/9] rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 overflow-hidden">
          <div className="absolute inset-0 opacity-25" aria-hidden="true">
            <svg className="w-full h-full" viewBox="0 0 400 225" preserveAspectRatio="none">
              <defs>
                <pattern id="hp2" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="white"/>
                </pattern>
              </defs>
              <rect width="400" height="225" fill="url(#hp2)"/>
            </svg>
          </div>
          <div className="absolute inset-0 grid place-items-center">
            <button className="size-14 rounded-full bg-white text-brand-700 grid place-items-center shadow-[0_12px_24px_-8px_rgba(0,0,0,0.4)] hover:scale-105 transition">
              <PlayFill width="22" height="22"/>
            </button>
          </div>
          {/* play time bar */}
          <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 text-[11px] text-white/85">
            <span className="tabular-nums">04:12</span>
            <div className="flex-1 h-1 rounded-full bg-white/20 overflow-hidden">
              <div className="h-full w-[36%] bg-white rounded-full"/>
            </div>
            <span className="tabular-nums">11:30</span>
          </div>
        </div>

        {/* progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-slate-700">Progres modul</span>
            <span className="font-bold text-brand-700 tabular-nums">64%</span>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full w-[64%] bg-gradient-to-r from-brand-500 to-brand-700 rounded-full"/>
          </div>
        </div>

        {/* lessons */}
        <ul className="mt-4 space-y-1.5">
          {[
            { name: "01 · Setup environment",  done: true,  time: "8 mnt" },
            { name: "02 · Variabel & tipe",    done: true,  time: "12 mnt" },
            { name: "03 · Fungsi & scope",     done: false, time: "15 mnt", active: true },
            { name: "04 · Async / await",      done: false, time: "18 mnt" },
          ].map((l) => (
            <li key={l.name} className={
              "flex items-center gap-3 rounded-xl px-3 py-2.5 ring-1 " +
              (l.active ? "bg-brand-50 ring-brand-100" : "bg-slate-50/60 ring-slate-100")
            }>
              <span className={
                "size-5 rounded-md grid place-items-center ring-1 shrink-0 " +
                (l.done ? "bg-brand-600 ring-brand-600 text-white" :
                 l.active ? "bg-white ring-brand-300 text-brand-600" : "bg-white ring-slate-200 text-slate-300")
              }>
                {l.done ? <IconCheckSm size={11}/> : l.active ? <PlayFill width="9" height="9"/> : <PlayFill width="9" height="9"/>}
              </span>
              <span className={"text-[12.5px] flex-1 truncate " + (l.active ? "font-semibold text-slate-900" : "text-slate-600")}>{l.name}</span>
              <span className="text-[11px] text-slate-400 tabular-nums">{l.time}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* floating AI tutor bubble */}
      <div className="hidden sm:block absolute -right-4 lg:-right-10 -top-4 z-20 rotate-[3deg] rounded-2xl bg-white ring-1 ring-slate-200/70 shadow-[0_18px_36px_-18px_rgba(18,35,125,0.35)] p-3.5 w-[230px]">
        <div className="flex items-center gap-2">
          <div className="size-7 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white grid place-items-center">
            <IconSparkle size={14}/>
          </div>
          <div className="text-[11.5px] font-bold text-slate-900">AI Tutor</div>
          <span className="ml-auto inline-flex items-center gap-1 text-[9.5px] text-emerald-600 font-semibold">
            <span className="size-1.5 rounded-full bg-emerald-500"/> Online
          </span>
        </div>
        <div className="mt-2 text-[11.5px] text-slate-600 leading-relaxed">
          Closure terjadi saat fungsi <span className="bg-slate-100 rounded px-1 font-mono">menyimpan referensi</span> ke variabel di lingkup luarnya.
        </div>
      </div>

      {/* floating certificate badge */}
      <div className="hidden sm:flex absolute -left-4 lg:-left-10 -bottom-6 z-20 -rotate-[4deg] items-center gap-3 rounded-2xl bg-white ring-1 ring-slate-200/70 shadow-[0_18px_36px_-18px_rgba(18,35,125,0.35)] p-3.5 w-[240px]">
        <div className="size-11 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white grid place-items-center">
          <IconBadge size={20}/>
        </div>
        <div className="min-w-0">
          <div className="text-[12px] font-bold text-slate-900">Sertifikat diterbitkan</div>
          <div className="text-[11px] text-slate-500">Diverifikasi oleh 14 mitra HR</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================ HERO */
function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* bg accents */}
      <div className="absolute -top-32 -left-32 size-[480px] rounded-full bg-brand-100/60 blur-3xl" aria-hidden="true"/>
      <div className="absolute -top-40 right-0 size-[520px] rounded-full bg-violet-100/60 blur-3xl" aria-hidden="true"/>

      <div className="relative mx-auto max-w-7xl px-5 lg:px-8 pt-20 lg:pt-28 pb-24 lg:pb-32">
        <div className="grid lg:grid-cols-2 gap-14 lg:gap-16 items-center">
          {/* left */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-[11.5px] font-bold tracking-[0.14em] uppercase text-brand-700 bg-brand-50 ring-1 ring-brand-100 rounded-full px-3 py-1.5">
              <IconSparkle size={12}/> Baru · AI Tutor 24/7 untuk semua kursus
            </div>
            <h1 className="mt-5 text-[40px] sm:text-[52px] lg:text-[60px] font-extrabold tracking-tight leading-[1.02] text-slate-900 text-balance">
              Jalur belajar yang <span className="text-brand-600">terarah</span>, untuk karier yang tumbuh cepat.
            </h1>
            <p className="mt-5 text-[16.5px] sm:text-[17px] text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0 text-pretty">
              Roadmap personal, AI Tutor 24/7, dan progres yang terukur — semua dalam satu platform yang dirancang untuk hasil nyata.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <a href="Login.html" className="inline-flex items-center gap-2 text-[15px] font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-5 py-3.5 shadow-[0_10px_24px_-10px_rgba(18,35,125,0.65)] transition">
                Mulai gratis 7 hari <ArrowR width="16" height="16"/>
              </a>
              <button className="inline-flex items-center gap-2 text-[15px] font-semibold rounded-xl ring-1 ring-slate-200 bg-white hover:bg-slate-50 text-slate-700 px-5 py-3.5 transition">
                <span className="grid place-items-center size-6 rounded-full bg-brand-50 text-brand-600">
                  <PlayFill width="10" height="10"/>
                </span>
                Lihat demo (2 mnt)
              </button>
            </div>

            {/* social proof */}
            <div className="mt-8 flex items-center justify-center lg:justify-start gap-5">
              <div className="flex -space-x-2">
                {["from-amber-300 to-amber-500","from-emerald-300 to-emerald-500","from-violet-300 to-violet-500","from-rose-300 to-rose-500"]
                  .map((c, i) => (<div key={i} className={"size-8 rounded-full ring-2 ring-surface bg-gradient-to-br " + c}/>))}
                <div className="size-8 rounded-full ring-2 ring-surface bg-slate-900 text-white text-[10px] font-bold grid place-items-center">+8k</div>
              </div>
              <div className="text-left">
                <div className="flex items-center gap-0.5 text-amber-500">
                  {[0,1,2,3,4].map(i => <Star key={i} width="13" height="13"/>)}
                  <span className="ml-1.5 text-[12.5px] font-bold text-slate-900">4,9 / 5</span>
                </div>
                <div className="text-[11.5px] text-slate-500">Dari 8.420 ulasan siswa</div>
              </div>
            </div>
          </div>

          {/* right — hero mock */}
          <div className="relative">
            <HeroMock/>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================ LOGOS BAR */
function LogosBar() {
  const logos = ["Tokoaja", "Nimbus", "Pintaria", "Brevo", "Sintra", "Kunci"];
  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-12 border-y border-slate-200/70">
        <div className="text-center text-[11.5px] uppercase tracking-[0.18em] font-semibold text-slate-400">
          Dipercaya tim pembelajaran di seluruh Indonesia
        </div>
        <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-8 gap-y-5 items-center">
          {logos.map((l) => (
            <div key={l} className="text-center font-extrabold tracking-tight text-slate-300 text-[20px] hover:text-slate-500 transition">
              {l}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================ FEATURES */
const FEATURES = [
  { icon: IconChart,    title: "Roadmap personal",    desc: "Jalur belajar tersusun otomatis berdasarkan tujuan karier dan level saat ini.",       tint: "bg-brand-50 text-brand-600" },
  { icon: IconSparkle,  title: "AI Tutor 24/7",       desc: "Tanya kapan saja — dapat penjelasan kontekstual lengkap dengan contoh kode.",      tint: "bg-violet-50 text-violet-600" },
  { icon: IconCap,      title: "Mentor bersertifikat",desc: "Sesi 1-on-1 dengan praktisi industri dari perusahaan teknologi terkemuka.",        tint: "bg-emerald-50 text-emerald-600" },
  { icon: IconBolt,     title: "Sesi adaptif",        desc: "Jadwal &amp; kesulitan menyesuaikan ritmemu — tidak pernah kepayahan, tidak pernah bosan.", tint: "bg-amber-50 text-amber-600" },
  { icon: IconBadge,    title: "Sertifikat resmi",    desc: "Sertifikat terverifikasi blockchain, diakui 140+ mitra HR di Asia Tenggara.",       tint: "bg-rose-50 text-rose-600" },
  { icon: IconUsers,    title: "Komunitas cohort",    desc: "Belajar bareng dalam batch, diskusi mingguan, dan proyek kolaboratif.",            tint: "bg-teal-50 text-teal-600" },
];

function Features() {
  return (
    <section id="features" className="relative">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-24 lg:py-32">
        <SectionHead
          eyebrow="Fitur Utama"
          title={<>Dirancang untuk hasil <span className="text-brand-600">yang terukur</span>.</>}
          desc="Bukan sekadar kumpulan video — Learnpath memandu setiap langkah dari nol sampai siap kerja."
        />
        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => {
            const Icn = f.icon;
            return (
              <div key={f.title} className="group rounded-2xl bg-card ring-1 ring-slate-200/70 hover:ring-slate-300 hover:-translate-y-0.5 transition-all duration-200 p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <div className={"size-12 rounded-xl grid place-items-center " + f.tint}>
                  <Icn size={22}/>
                </div>
                <h3 className="mt-5 text-[17px] font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-[14px] text-slate-600 leading-relaxed">{f.desc}</p>
                <div className="mt-5 inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600 opacity-0 group-hover:opacity-100 transition">
                  Pelajari <ArrowR width="13" height="13"/>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function SectionHead({ eyebrow, title, desc, align = "center" }) {
  const a = align === "center" ? "text-center mx-auto" : "text-left";
  return (
    <div className={"max-w-2xl " + a}>
      <div className="inline-flex items-center gap-1.5 text-[11.5px] font-bold tracking-[0.14em] uppercase text-brand-700 bg-brand-50 ring-1 ring-brand-100 rounded-full px-2.5 py-1">
        {eyebrow}
      </div>
      <h2 className="mt-5 text-[32px] sm:text-[40px] font-extrabold tracking-tight text-slate-900 leading-[1.05] text-balance">{title}</h2>
      {desc && <p className="mt-5 text-[15.5px] text-slate-600 leading-relaxed text-pretty">{desc}</p>}
    </div>
  );
}

/* ============================================================ HOW IT WORKS */
const STEPS = [
  { n: "01", title: "Tentukan tujuanmu",    desc: "Pilih peran impian — Frontend, Data Scientist, Product Designer, atau yang lain.", icon: IconCap },
  { n: "02", title: "Ikuti roadmap",        desc: "Materi tersusun otomatis dengan urutan yang masuk akal. Tidak perlu menebak.",     icon: IconChart },
  { n: "03", title: "Lulus & buktikan",     desc: "Sertifikat + portfolio yang sudah direview mentor. Siap ditampilkan ke recruiter.", icon: IconBadge },
];

function HowItWorks() {
  return (
    <section id="how" className="relative bg-gradient-to-b from-brand-50/30 to-transparent">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-24 lg:py-32">
        <SectionHead
          eyebrow="Cara Kerja"
          title={<>Dari nol ke <span className="text-brand-600">siap kerja</span> dalam 3 langkah.</>}
          desc="Sederhana tapi terstruktur. Setiap langkah punya milestone yang jelas."
        />

        <div className="mt-16 grid lg:grid-cols-3 gap-6 relative">
          {/* connecting line */}
          <div className="hidden lg:block absolute top-12 left-[16.6%] right-[16.6%] h-px bg-gradient-to-r from-brand-100 via-brand-300 to-brand-100" aria-hidden="true"/>

          {STEPS.map((s, i) => {
            const Icn = s.icon;
            return (
              <div key={s.n} className="relative rounded-2xl bg-card ring-1 ring-slate-200/70 p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <div className="flex items-center gap-3">
                  <div className="relative grid place-items-center size-12 rounded-2xl bg-brand-600 text-white">
                    <Icn size={22}/>
                  </div>
                  <div className="text-[42px] font-extrabold text-slate-100 tracking-tighter leading-none">{s.n}</div>
                </div>
                <h3 className="mt-6 text-[19px] font-bold text-slate-900">{s.title}</h3>
                <p className="mt-2.5 text-[14.5px] text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============================================================ COURSES */
const COURSE_CATS = [
  { name: "Pengembangan Web",    count: 48, hours: 320, color: "from-brand-500 to-brand-700",     icon: IconBook  },
  { name: "Data & AI",           count: 36, hours: 280, color: "from-violet-500 to-fuchsia-600",  icon: IconChart },
  { name: "Desain Produk",       count: 24, hours: 190, color: "from-teal-500 to-emerald-600",    icon: IconBadge },
  { name: "Bisnis & Karier",     count: 18, hours: 140, color: "from-amber-500 to-orange-600",    icon: IconWallet },
  { name: "Bahasa Inggris",      count: 12, hours:  96, color: "from-rose-500 to-pink-600",       icon: IconMessage },
  { name: "Soft Skills",         count: 14, hours: 110, color: "from-slate-500 to-slate-700",     icon: IconUsers },
];

function Courses() {
  return (
    <section id="courses" className="relative">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-24 lg:py-32">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <SectionHead
            align="left"
            eyebrow="Kursus"
            title={<>Pilih dari <span className="text-brand-600">128+ kursus</span> di kategori paling diminati.</>}
            desc="Dari fundamental sampai topik lanjutan — semua dengan proyek nyata."
          />
          <a href="#" className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-600 hover:text-brand-700">
            Lihat semua kursus <ArrowR width="14" height="14"/>
          </a>
        </div>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {COURSE_CATS.map((c) => {
            const Icn = c.icon;
            return (
              <a key={c.name} href="#" className="group relative overflow-hidden rounded-2xl bg-card ring-1 ring-slate-200/70 hover:ring-slate-300 p-7 transition shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                <div className={"size-14 rounded-2xl grid place-items-center text-white bg-gradient-to-br " + c.color}>
                  <Icn size={26}/>
                </div>
                <h3 className="mt-5 text-[17px] font-bold text-slate-900">{c.name}</h3>
                <div className="mt-2 flex items-center gap-3 text-[12.5px] text-slate-500">
                  <span><span className="font-semibold text-slate-700 tabular-nums">{c.count}</span> kursus</span>
                  <span className="size-1 rounded-full bg-slate-300"/>
                  <span><span className="font-semibold text-slate-700 tabular-nums">{c.hours}</span> jam</span>
                </div>
                <div className="mt-5 inline-flex items-center gap-1 text-[12.5px] font-semibold text-brand-600">
                  Mulai jelajahi <ArrowR width="13" height="13" className="group-hover:translate-x-0.5 transition"/>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============================================================ AI TUTOR SECTION */
function AITutor() {
  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-24 lg:py-32">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 text-white">
          {/* bg */}
          <div className="absolute inset-0 opacity-[0.12]" aria-hidden="true">
            <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 800 400">
              <defs>
                <pattern id="aih" width="32" height="32" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="white"/>
                </pattern>
              </defs>
              <rect width="800" height="400" fill="url(#aih)"/>
            </svg>
          </div>
          <div className="absolute -right-20 -top-20 size-72 rounded-full bg-white/10 blur-3xl" aria-hidden="true"/>
          <div className="absolute -left-32 -bottom-24 size-80 rounded-full bg-violet-400/30 blur-3xl" aria-hidden="true"/>

          <div className="relative grid lg:grid-cols-2 gap-12 lg:gap-14 items-center p-10 sm:p-14 lg:p-20">
            {/* left */}
            <div>
              <div className="inline-flex items-center gap-2 text-[11.5px] font-bold tracking-[0.14em] uppercase bg-white/15 ring-1 ring-white/20 backdrop-blur rounded-full px-3 py-1.5">
                <IconSparkle size={12}/> AI Tutor
              </div>
              <h2 className="mt-4 text-[32px] sm:text-[40px] font-extrabold tracking-tight leading-[1.05] text-balance">
                Tanya apa saja, kapan saja — tutor pribadimu tidak pernah tidur.
              </h2>
              <p className="mt-4 text-[15.5px] text-white/80 leading-relaxed text-pretty">
                Konteks materimu langsung dikenali. Penjelasan dengan contoh, bukan jawaban template. Bisa diminta meng-quiz, merangkum, atau membahas error spesifik.
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  "Penjelasan kontekstual dengan contoh kode",
                  "Quiz otomatis untuk mengecek pemahaman",
                  "Tersedia dalam Bahasa Indonesia & Inggris",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3 text-[14.5px] text-white/90">
                    <span className="mt-0.5 grid place-items-center size-5 rounded-md bg-emerald-400/20 ring-1 ring-emerald-300/30 text-emerald-300 shrink-0">
                      <IconCheckSm size={12}/>
                    </span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="Login.html" className="inline-flex items-center gap-2 text-[14.5px] font-semibold rounded-xl bg-white text-brand-700 hover:bg-brand-50 px-4 py-3 shadow-sm">
                  Coba AI Tutor <ArrowR width="14" height="14"/>
                </a>
                <a href="#" className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-white/90 hover:text-white px-2 py-3">
                  Pelajari cara kerjanya
                </a>
              </div>
            </div>

            {/* right — chat mock */}
            <div className="relative">
              <div className="rounded-2xl bg-white ring-1 ring-white/30 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.4)] p-4 space-y-3 max-w-md mx-auto">
                <ChatBubble me text="Bagaimana cara closure bekerja di JavaScript?"/>
                <ChatBubble text="Closure adalah ketika fungsi 'mengingat' variabel dari lingkup luarnya, meskipun lingkup itu sudah selesai dijalankan."/>
                <CodeBlock/>
                <ChatBubble me text="Bisa kasih quiz singkat?"/>
                <ChatBubble typing/>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ChatBubble({ me, text, typing }) {
  if (typing) {
    return (
      <div className="flex justify-start">
        <div className="rounded-2xl rounded-bl-md bg-slate-100 px-3 py-2.5 inline-flex items-center gap-1">
          {[0,1,2].map(i => <span key={i} className="size-1.5 rounded-full bg-slate-400 animate-bounce" style={{animationDelay: `${i*120}ms`}}/>)}
        </div>
      </div>
    );
  }
  return (
    <div className={"flex " + (me ? "justify-end" : "justify-start")}>
      <div className={
        "max-w-[85%] text-[13.5px] leading-relaxed px-3.5 py-2.5 rounded-2xl " +
        (me ? "bg-brand-600 text-white rounded-br-md" : "bg-slate-100 text-slate-800 rounded-bl-md")
      }>{text}</div>
    </div>
  );
}

function CodeBlock() {
  return (
    <div className="rounded-xl bg-slate-900 text-slate-100 text-[12px] font-mono p-3 leading-relaxed shadow-inner">
      <div className="text-slate-400">// counter.js</div>
      <div><span className="text-violet-300">function</span> <span className="text-emerald-300">makeCounter</span>() {"{"}</div>
      <div className="pl-3"><span className="text-violet-300">let</span> n = <span className="text-amber-300">0</span>;</div>
      <div className="pl-3"><span className="text-violet-300">return</span> () =&gt; ++n;</div>
      <div>{"}"}</div>
    </div>
  );
}

/* ============================================================ STATS */
const STATS = [
  { v: "8.420+",  l: "Siswa aktif" },
  { v: "128",     l: "Kursus terkurasi" },
  { v: "94%",     l: "Tingkat penyelesaian" },
  { v: "4,9 / 5", l: "Rating siswa" },
];
function Stats() {
  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 pt-8 pb-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {STATS.map((s) => (
            <div key={s.l} className="rounded-2xl bg-card ring-1 ring-slate-200/70 px-6 py-8 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="text-[36px] sm:text-[42px] font-extrabold tracking-tight text-brand-600 leading-none">{s.v}</div>
              <div className="mt-2 text-[12.5px] text-slate-500">{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================ TESTIMONIALS */
const TESTIMONIALS = [
  { name: "Rifqi Andika",   role: "Frontend Engineer · Jakarta",  text: "Dari pemula ke kontributor open-source dalam 4 bulan. Roadmap-nya bikin saya nggak nebak-nebak lagi.", color: "from-brand-300 to-brand-500" },
  { name: "Maya Anggraini", role: "Data Analyst · Surabaya",       text: "AI Tutor jadi penyelamat saat stuck malam-malam. Penjelasannya pas, tidak terlalu panjang, tidak terlalu pendek.", color: "from-emerald-300 to-emerald-500" },
  { name: "Dimas Prabowo",  role: "Product Designer · Bandung",   text: "Sertifikat Learnpath beneran dilihat recruiter. Diterima di 3 perusahaan dalam 6 minggu setelah lulus.", color: "from-violet-300 to-violet-500" },
];
function Testimonials() {
  return (
    <section className="relative bg-gradient-to-b from-transparent to-brand-50/30">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-24 lg:py-32">
        <SectionHead
          eyebrow="Testimoni"
          title={<>Cerita nyata dari <span className="text-brand-600">siswa Learnpath</span>.</>}
          desc="Tidak ada review berbayar — semua dari alumni yang sudah lulus dan bekerja."
        />
        <div className="mt-16 grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="relative rounded-2xl bg-card ring-1 ring-slate-200/70 p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <div className="flex items-center gap-0.5 text-amber-500">
                {[0,1,2,3,4].map(i => <Star key={i} width="14" height="14"/>)}
              </div>
              <blockquote className="mt-5 text-[15px] text-slate-800 leading-relaxed">"{t.text}"</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 pt-6 border-t border-slate-100">
                <div className={"size-10 rounded-full bg-gradient-to-br grid place-items-center text-white font-bold text-[12px] " + t.color}>
                  {t.name.split(" ").map(s => s[0]).slice(0,2).join("")}
                </div>
                <div>
                  <div className="text-[13.5px] font-bold text-slate-900">{t.name}</div>
                  <div className="text-[11.5px] text-slate-500">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================ PRICING */
const PLANS = [
  {
    name: "Basic", desc: "Mulai eksplorasi tanpa biaya.",
    price: "Rp 0", period: "selamanya",
    cta: "Mulai gratis",
    features: ["12 kursus gratis pilihan", "AI Tutor terbatas (10/hari)", "Sertifikat partisipasi", "Dukungan komunitas"],
    popular: false,
  },
  {
    name: "Pro", desc: "Untuk yang serius berkembang.",
    price: "Rp 199.000", period: "/bulan",
    cta: "Coba 7 hari gratis",
    features: ["Akses 128+ kursus", "AI Tutor tanpa batas", "Sertifikat terverifikasi", "Sesi mentor 2x/bulan", "Review portfolio", "Komunitas cohort"],
    popular: true,
  },
  {
    name: "Team", desc: "Untuk tim & perusahaan.",
    price: "Rp 499.000", period: "/bulan / 5 user",
    cta: "Hubungi sales",
    features: ["Semua di paket Pro", "Dashboard admin", "Analitik tim", "SSO & SCIM", "Manajer akun khusus"],
    popular: false,
  },
];

function Pricing() {
  const [annual, setAnnual] = useState(false);
  return (
    <section id="pricing" className="relative">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-24 lg:py-32">
        <SectionHead
          eyebrow="Harga"
          title={<>Bayar untuk hasil, <span className="text-brand-600">bukan kontrak.</span></>}
          desc="Mulai gratis, upgrade saat siap. Batalkan kapan saja tanpa biaya tersembunyi."
        />

        {/* annual toggle */}
        <div className="mt-10 flex items-center justify-center gap-3">
          <span className={"text-[13.5px] font-semibold " + (!annual ? "text-slate-900" : "text-slate-400")}>Bulanan</span>
          <button onClick={() => setAnnual(a => !a)}
                  className={"relative w-12 h-6 rounded-full transition " + (annual ? "bg-brand-600" : "bg-slate-200")}>
            <span className={"absolute top-0.5 size-5 rounded-full bg-white shadow transition " + (annual ? "left-6" : "left-0.5")}/>
          </button>
          <span className={"text-[13.5px] font-semibold " + (annual ? "text-slate-900" : "text-slate-400")}>Tahunan</span>
          <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 ring-1 ring-emerald-200 rounded-full px-2 py-0.5">Hemat 20%</span>
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-6 items-stretch">
          {PLANS.map((p) => (
            <div key={p.name} className={
              "relative rounded-3xl p-8 transition flex flex-col " +
              (p.popular
                ? "bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 text-white ring-1 ring-brand-500 shadow-[0_24px_60px_-24px_rgba(18,35,125,0.45)] md:-translate-y-2"
                : "bg-card ring-1 ring-slate-200/70 text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.04)]")
            }>
              {p.popular && (
                <span className="absolute -top-3 right-6 inline-flex items-center gap-1 text-[10.5px] font-bold tracking-wider uppercase bg-amber-400 text-amber-900 rounded-full px-2.5 py-1 ring-2 ring-brand-700">
                  Paling populer
                </span>
              )}
              <div>
                <div className={"text-[13px] font-bold uppercase tracking-[0.14em] " + (p.popular ? "text-brand-200" : "text-brand-600")}>{p.name}</div>
                <div className={"mt-2 text-[14px] " + (p.popular ? "text-white/75" : "text-slate-500")}>{p.desc}</div>
                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className={"text-[34px] sm:text-[40px] font-extrabold tracking-tight tabular-nums " + (p.popular ? "text-white" : "text-slate-900")}>
                    {annual && p.price !== "Rp 0" ? `Rp ${Math.round(parseInt(p.price.replace(/\D/g,'')) * 0.8 / 1000).toLocaleString('id-ID')}.000` : p.price}
                  </span>
                  <span className={"text-[13px] " + (p.popular ? "text-white/70" : "text-slate-500")}>{p.period}</span>
                </div>
              </div>

              <ul className="mt-6 space-y-2.5 flex-1">
                {p.features.map((f) => (
                  <li key={f} className={"flex items-start gap-2.5 text-[14px] " + (p.popular ? "text-white/90" : "text-slate-700")}>
                    <span className={
                      "mt-0.5 grid place-items-center size-4.5 rounded-md shrink-0 " +
                      (p.popular ? "bg-white/15 text-emerald-300 ring-1 ring-white/20" : "bg-brand-50 text-brand-600")
                    }>
                      <IconCheckSm size={11}/>
                    </span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <a href="Login.html" className={
                "mt-7 w-full text-center inline-flex items-center justify-center gap-2 text-[14px] font-semibold rounded-xl py-3 transition " +
                (p.popular
                  ? "bg-white text-brand-700 hover:bg-brand-50"
                  : "ring-1 ring-slate-200 bg-white hover:bg-slate-50 text-slate-700")
              }>
                {p.cta} <ArrowR width="14" height="14"/>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================ FAQ */
const FAQS = [
  { q: "Apakah Learnpath cocok untuk pemula total?",                 a: "Ya. Roadmap personal akan menyesuaikan level mulai dari nol — kami punya jalur khusus untuk yang belum pernah coding atau desain sama sekali." },
  { q: "Bagaimana cara kerja AI Tutor?",                              a: "AI Tutor mengenali konteks materi dan progres belajarmu. Pertanyaan dijawab dengan referensi langsung ke pelajaran terkait, lengkap dengan contoh praktis." },
  { q: "Apakah sertifikat Learnpath diakui industri?",                a: "Sertifikat kami diverifikasi via blockchain dan diakui oleh 140+ mitra HR di Asia Tenggara. Banyak alumni diterima kerja dalam 6–12 minggu pasca-lulus." },
  { q: "Bisa batal langganan kapan saja?",                            a: "Tentu. Tidak ada kontrak minimum. Batalkan dari pengaturan akun — akses berlanjut sampai akhir periode tagihan." },
  { q: "Apakah ada diskon untuk pelajar?",                            a: "Ada diskon 40% untuk pelajar/mahasiswa aktif. Cukup verifikasi dengan email institusi atau kartu pelajar di pengaturan akun." },
  { q: "Bagaimana dukungan untuk paket Team?",                        a: "Paket Team mendapat manajer akun khusus, onboarding tim, dan SLA respons dukungan 4 jam pada hari kerja." },
];

function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="relative">
      <div className="mx-auto max-w-3xl px-5 lg:px-8 py-24 lg:py-32">
        <SectionHead
          eyebrow="FAQ"
          title={<>Pertanyaan yang <span className="text-brand-600">sering muncul</span>.</>}
          desc="Belum menemukan jawabanmu? Hubungi tim dukungan kami."
        />
        <div className="mt-12 rounded-2xl bg-card ring-1 ring-slate-200/70 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden divide-y divide-slate-100">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={i}>
                <button onClick={() => setOpen(isOpen ? -1 : i)} className="w-full flex items-center gap-4 text-left px-6 sm:px-7 py-6 hover:bg-slate-50/50 transition">
                  <span className="flex-1 text-[15px] sm:text-[16px] font-semibold text-slate-900">{f.q}</span>
                  <span className={"size-8 grid place-items-center rounded-full ring-1 transition shrink-0 " + (isOpen ? "bg-brand-600 ring-brand-600 text-white rotate-45" : "bg-white ring-slate-200 text-slate-500")}>
                    <IconPlus size={14}/>
                  </span>
                </button>
                <div className={"grid transition-all duration-300 " + (isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="overflow-hidden">
                    <p className="px-6 sm:px-7 pb-6 text-[14.5px] text-slate-600 leading-relaxed">{f.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ============================================================ CTA */
function CTABanner() {
  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 pb-24 lg:pb-32">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 text-white p-12 sm:p-16 lg:p-20 text-center">
          <div className="absolute inset-0 opacity-[0.12]" aria-hidden="true">
            <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 800 300">
              <defs>
                <pattern id="cta" width="32" height="32" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="white"/>
                </pattern>
              </defs>
              <rect width="800" height="300" fill="url(#cta)"/>
            </svg>
          </div>
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 size-72 rounded-full bg-white/10 blur-3xl" aria-hidden="true"/>

          <div className="relative max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 text-[11.5px] font-bold tracking-[0.14em] uppercase bg-white/15 ring-1 ring-white/20 backdrop-blur rounded-full px-3 py-1.5">
              <IconSparkle size={12}/> Coba 7 hari gratis
            </div>
            <h2 className="mt-5 text-[34px] sm:text-[44px] font-extrabold tracking-tight leading-[1.05] text-balance">
              Karier baru dimulai dari kebiasaan belajar yang baru.
            </h2>
            <p className="mt-4 text-[16px] text-white/80 leading-relaxed">
              Buat akun gratis dalam 30 detik. Tidak butuh kartu kredit. Batalkan kapan saja.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a href="Login.html" className="inline-flex items-center gap-2 text-[15px] font-semibold rounded-xl bg-white text-brand-700 hover:bg-brand-50 px-5 py-3.5 shadow-sm">
                Mulai sekarang <ArrowR width="15" height="15"/>
              </a>
              <a href="#pricing" className="inline-flex items-center gap-2 text-[15px] font-semibold text-white/90 hover:text-white px-3 py-3.5">
                Lihat semua paket
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================ FOOTER */
const FOOTER_LINKS = [
  { title: "Produk",     links: ["Kursus", "AI Tutor", "Mentor", "Sertifikat", "Cohort"] },
  { title: "Perusahaan", links: ["Tentang", "Karier", "Blog", "Press kit", "Kontak"] },
  { title: "Sumber Daya",links: ["Bantuan", "Komunitas", "Status sistem", "Roadmap publik", "Changelog"] },
  { title: "Legal",      links: ["Ketentuan", "Privasi", "Cookie", "Akreditasi", "Keamanan"] },
];

function Footer() {
  return (
    <footer className="relative border-t border-slate-200/70 bg-white">
      <div className="mx-auto max-w-7xl px-5 lg:px-8 py-16 lg:py-20">
        <div className="grid lg:grid-cols-[2fr_3fr] gap-12">
          {/* brand */}
          <div>
            <a href="#" className="flex items-center gap-2.5">
              <span className="grid place-items-center size-10 rounded-xl bg-brand-600 text-white"><LogoMark className="size-5"/></span>
              <div className="leading-tight">
                <div className="font-extrabold text-[18px] tracking-tight text-slate-900">Learnpath</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-slate-500">Learn Smarter, Grow Faster</div>
              </div>
            </a>
            <p className="mt-4 text-[14px] text-slate-600 leading-relaxed max-w-sm">
              Platform pembelajaran terstruktur untuk talenta digital Indonesia. Roadmap personal, AI Tutor, dan sertifikat yang diakui industri.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {[
                <svg key="x" viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="m18.7 3 4.6 5.4-7.3 8.1L9 22.5l-4.6-5.4 7.3-8.1L18.7 3Zm-1.4 2L11.6 11.3 5.5 18l4.9-.1 5.6-6.3L21.5 5l-4.2 0Z"/></svg>,
                <svg key="li" viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M4 4.5A2.5 2.5 0 1 1 4 9.5 2.5 2.5 0 0 1 4 4.5Zm.4 6.5h-1V21h1V11ZM10 11H8.7V21H10v-5c0-2 1.2-2.9 2.5-2.9 1.4 0 2 1 2 2.6V21H16v-5.5c0-3-1.7-4.7-4-4.7-1.2 0-2 .6-2 1.4V11Z"/></svg>,
                <svg key="yt" viewBox="0 0 24 24" fill="currentColor" width="14" height="14"><path d="M22 8.4a3 3 0 0 0-2-2C18 6 12 6 12 6s-6 0-8 .4a3 3 0 0 0-2 2 31 31 0 0 0-.5 4 31 31 0 0 0 .5 4 3 3 0 0 0 2 2C6 18 12 18 12 18s6 0 8-.4a3 3 0 0 0 2-2 31 31 0 0 0 .5-4 31 31 0 0 0-.5-3.6Zm-12 5.4V8.6l5 2.6-5 2.6Z"/></svg>,
                <svg key="ig" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" width="14" height="14"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.7"/><circle cx="17" cy="7" r="1.2" fill="currentColor"/></svg>,
              ].map((s, i) => (
                <a key={i} href="#" className="size-9 grid place-items-center rounded-lg ring-1 ring-slate-200 text-slate-500 hover:text-brand-600 hover:ring-brand-200 transition">
                  {s}
                </a>
              ))}
            </div>
          </div>

          {/* links */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {FOOTER_LINKS.map((c) => (
              <div key={c.title}>
                <div className="text-[12px] font-bold uppercase tracking-[0.14em] text-slate-900">{c.title}</div>
                <ul className="mt-3 space-y-2">
                  {c.links.map((l) => (
                    <li key={l}>
                      <a href="#" className="text-[13.5px] text-slate-500 hover:text-brand-600 transition">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-slate-500">
          <div>© 2026 PT Learnpath Indonesia. Hak cipta dilindungi.</div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-emerald-500"/> Sistem normal</span>
            <a href="#" className="hover:text-brand-600">Bahasa: ID</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

Object.assign(window, { Nav, Hero, LogosBar, Features, HowItWorks, Courses, AITutor, Stats, Testimonials, Pricing, FAQ, CTABanner, Footer });
