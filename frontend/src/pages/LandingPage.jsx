import { useNavigate } from "react-router-dom";
import aksarayaLogo from "../assets/aksaraya-logo.png";
import aksarayaBg from "../assets/aksaraya-bg.jpg";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full bg-[#1A1A1B] text-[#F5F5DC] overflow-hidden">
      {/* ================= HERO SECTION (POLISH PREMIUM) ================= */}
<section
  className="relative min-h-screen flex items-center px-6 overflow-hidden"
  style={{
    backgroundImage: `linear-gradient(
      rgba(26,26,27,0.88),
      rgba(26,26,27,0.94)
    ), url(${aksarayaBg})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  }}
>
  {/* ===== ATMOSPHERIC GOLD LAYERS ===== */}
  <div className="absolute -top-40 left-1/4 w-[600px] h-[600px] bg-[#D4AF37]/10 blur-[160px] rounded-full" />
  <div className="absolute bottom-[-200px] right-1/4 w-[500px] h-[500px] bg-[#D4AF37]/10 blur-[160px] rounded-full" />

  {/* ===== SUBTLE TEXTURE (EMPTY SPACE FILLER) ===== */}
  <div className="absolute inset-0 bg-gradient-to-br from-transparent via-black/10 to-black/40" />

  <div className="relative max-w-6xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
    
    {/* ===== LEFT : BRAND CORE ===== */}
    <div className="space-y-8">
      <img
        src={aksarayaLogo}
        alt="Aksaraya Logo"
        className="w-36 md:w-44
                   drop-shadow-[0_0_35px_rgba(212,175,55,0.65)]"
      />

      <h1 className="text-4xl md:text-5xl xl:text-6xl
                     font-serif font-semibold leading-tight">
        <span className="text-[#D4AF37]">
          Gerbang Menuju
        </span>
        <br />
        <span className="text-[#F5F5DC]">
          Puncak Prestasi Anda
        </span>
      </h1>

      <p className="text-[#CFCFCF] text-lg leading-relaxed max-w-xl">
        Platform simulasi ujian berbasis analitik yang membantu Anda
        berpikir lebih tajam, lebih terarah, dan lebih siap menghadapi tantangan nyata.
      </p>

      {/* ===== CTA + TRUST MARKERS ===== */}
      <div className="flex flex-wrap items-center gap-6 pt-4">
        <button
          onClick={() => navigate("/login")}
          className="px-9 py-3 rounded-lg
                     bg-[#D4AF37] text-[#1A1A1B]
                     font-semibold tracking-wide
                     shadow-[0_12px_40px_rgba(212,175,55,0.45)]
                     hover:brightness-110
                     hover:shadow-[0_16px_55px_rgba(212,175,55,0.65)]
                     transition"
        >
          Mulai Simulasi
        </button>

        <div className="flex gap-4 text-sm text-slate-300">
          <span>✓ Presisi Tinggi</span>
          <span>✓ Sistematis</span>
          <span>✓ Analitik</span>
        </div>
      </div>
    </div>

    {/* ===== RIGHT : GLASS STATEMENT (ANTI-KOSONG) ===== */}
    <div className="hidden md:flex justify-center">
      <div
        className="relative backdrop-blur-2xl bg-white/5
                   border border-white/15
                   rounded-2xl p-12 max-w-md
                   shadow-[0_25px_80px_rgba(212,175,55,0.25)]
                   before:absolute before:inset-0
                   before:rounded-2xl
                   before:bg-gradient-to-br
                   before:from-[#D4AF37]/10
                   before:to-transparent
                   before:opacity-40"
      >
        <h3 className="font-serif text-2xl text-[#D4AF37] mb-4 tracking-wide">
          AKSARAYA
        </h3>
        <p className="text-[#E5E5E5] text-lg leading-relaxed">
          Asah Akal, Jelajahi Cakrawala,
          <br />
          Temukan Sejuta Makna.
        </p>
      </div>
    </div>

  </div>
</section>

      {/* ================= FILOSOFI KAMI ================= */}
<section className="bg-[#F5F5DC] py-24 px-6">
  <div className="max-w-7xl mx-auto">

    {/* HEADER */}
    <div className="text-center mb-16">
      <h2 className="text-4xl font-serif font-semibold text-[#1A1A1B] mb-4">
        Filosofi Kami
      </h2>
      <p className="text-[#4A4A4A] max-w-2xl mx-auto text-lg">
        AKSARAYA dibangun bukan sekadar sebagai platform,
        melainkan sebagai landasan perjalanan intelektual.
      </p>
    </div>

    {/* CONTENT */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

      {/* GAPURA */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-black/5">
        <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-full
                        bg-[#D4AF37]/15 text-[#D4AF37] text-2xl font-bold">
          ⛩
        </div>
        <h3 className="text-xl font-semibold text-[#1A1A1B] mb-3">
          Gapura Peradaban
        </h3>
        <p className="text-[#4A4A4A] leading-relaxed">
          Kami adalah jembatan yang menghubungkan persiapan Anda
          menuju masa depan yang gemilang dan terarah.
        </p>
      </div>

      {/* BINTANG */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-black/5">
        <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-full
                        bg-[#D4AF37]/15 text-[#D4AF37] text-2xl font-bold">
          ★
        </div>
        <h3 className="text-xl font-semibold text-[#1A1A1B] mb-3">
          Bintang Kejayaan
        </h3>
        <p className="text-[#4A4A4A] leading-relaxed">
          Setiap soal dan simulasi dirancang untuk mendekatkan Anda
          pada visi, target, dan pencapaian tertinggi.
        </p>
      </div>

      {/* AKAR BUDAYA */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-black/5">
        <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-full
                        bg-[#D4AF37]/15 text-[#D4AF37] text-2xl font-bold">
          ❖
        </div>
        <h3 className="text-xl font-semibold text-[#1A1A1B] mb-3">
          Akar Budaya & Integritas
        </h3>
        <p className="text-[#4A4A4A] leading-relaxed">
          Kesuksesan sejati dibangun di atas landasan kejujuran,
          disiplin, dan nilai yang kokoh.
        </p>
      </div>

    </div>
  </div>
</section>

{/* ================= FITUR UTAMA ================= */}
<section className="bg-[#EFEFDF] py-24 px-6">
  <div className="max-w-7xl mx-auto">

    {/* HEADER */}
    <div className="text-center mb-16">
      <h2 className="text-4xl font-serif font-semibold text-[#1A1A1B] mb-4">
        Fitur Utama
      </h2>
      <p className="text-[#4A4A4A] max-w-2xl mx-auto text-lg">
        Dirancang dengan pendekatan presisi tinggi untuk
        mendukung perjalanan intelektual Anda secara terukur.
      </p>
    </div>

    {/* FEATURE GRID */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

      {/* PRESISI */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-black/5
                      hover:shadow-md transition">
        <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-full
                        bg-[#D4AF37]/15 text-[#D4AF37] text-2xl font-bold">
          ★
        </div>
        <h3 className="text-xl font-semibold text-[#1A1A1B] mb-3">
          Presisi
        </h3>
        <p className="text-[#4A4A4A] leading-relaxed">
          Bank soal akurat dan terkurasi, disusun berdasarkan
          standar kompetensi dan kebutuhan nyata ujian.
        </p>
      </div>

      {/* SISTEMATIS */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-black/5
                      hover:shadow-md transition">
        <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-full
                        bg-[#D4AF37]/15 text-[#D4AF37] text-2xl font-bold">
          ⛩
        </div>
        <h3 className="text-xl font-semibold text-[#1A1A1B] mb-3">
          Sistematis
        </h3>
        <p className="text-[#4A4A4A] leading-relaxed">
          Alur latihan terstruktur dari dasar hingga lanjutan,
          membantu membangun pemahaman secara bertahap.
        </p>
      </div>

      {/* ANALITIK */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-black/5
                      hover:shadow-md transition">
        <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-full
                        bg-[#D4AF37]/15 text-[#D4AF37] text-2xl font-bold">
          A
        </div>
        <h3 className="text-xl font-semibold text-[#1A1A1B] mb-3">
          Analitik
        </h3>
        <p className="text-[#4A4A4A] leading-relaxed">
          Laporan hasil mendalam dan grafik perkembangan
          untuk membantu evaluasi diri secara objektif.
        </p>
      </div>

    </div>
  </div>
</section>

{/* ================= SLOGAN ================= */}
<section className="bg-[#F5F5DC] py-28 px-6 overflow-visible">
  <div className="max-w-5xl mx-auto text-center">

    <p
      className="text-4xl md:text-5xl font-serif font-semibold
                 text-[#1A1A1B] leading-[1.35]"
    >
      <span className="inline-block pb-[0.35em]">
        Asah Akal,
      </span>

      <br />

      <span className="inline-block mt-3 pb-[0.35em]">
        Jelajahi Cakrawala,
      </span>

      <br />

      <span
        className="inline-block mt-3 pb-[0.35em]
                   bg-gradient-to-r from-[#1A1A1B] to-[#D4AF37]
                   bg-clip-text text-transparent"
      >
        Temukan Sejuta Makna.
      </span>
    </p>

  </div>
</section>


{/* ================= LANGKAH MENUJU SUKSES ================= */}
<section className="bg-[#1A1A1B] py-24 px-6">
  <div className="max-w-6xl mx-auto">

    {/* HEADER */}
    <h2 className="text-center text-3xl md:text-4xl font-serif font-semibold
                   text-[#D4AF37] mb-16">
      Langkah Menuju Sukses
    </h2>

    {/* STEPS */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">

      {/* STEP 1 */}
      <div className="space-y-4">
        <div className="text-5xl font-serif font-bold text-[#D4AF37]">1</div>
        <h4 className="text-lg font-semibold text-[#F5F5DC]">
          Daftar Akun
        </h4>
        <p className="text-sm text-slate-400 leading-relaxed">
          Masuki gerbang pengetahuan kami dan mulailah perjalanan intelektual Anda.
        </p>
      </div>

      {/* STEP 2 */}
      <div className="space-y-4">
        <div className="text-5xl font-serif font-bold text-[#D4AF37]">2</div>
        <h4 className="text-lg font-semibold text-[#F5F5DC]">
          Latihan Terpola
        </h4>
        <p className="text-sm text-slate-400 leading-relaxed">
          Asah kemampuan melalui simulasi dengan standar tinggi dan sistematis.
        </p>
      </div>

      {/* STEP 3 */}
      <div className="space-y-4">
        <div className="text-5xl font-serif font-bold text-[#D4AF37]">3</div>
        <h4 className="text-lg font-semibold text-[#F5F5DC]">
          Evaluasi Mandiri
        </h4>
        <p className="text-sm text-slate-400 leading-relaxed">
          Temukan makna dari setiap hasil untuk perbaikan yang berkelanjutan.
        </p>
      </div>

    </div>
  </div>
</section>

{/* ================= FOOTER AKSARAYA ================= */}
<footer className="bg-[#1A1A1B] text-slate-400 pt-20 pb-10 px-6">
  <div className="max-w-7xl mx-auto">

    {/* CTA FINAL */}
    <div className="text-center mb-20">
      <h3 className="text-2xl md:text-3xl font-serif font-semibold
                     text-[#F5F5DC] mb-4">
        Siap Memasuki Gerbang Prestasi?
      </h3>

      <p className="text-sm md:text-base max-w-xl mx-auto mb-8">
        Aksaraya hadir sebagai pendamping intelektual dalam setiap langkah
        persiapan Anda menuju pencapaian tertinggi.
      </p>

      <a
        href="/login"
        className="inline-block px-10 py-3 rounded-md
                   bg-[#D4AF37] text-[#1A1A1B]
                   font-semibold tracking-wide
                   hover:bg-[#c9a635] transition"
      >
        Mulai Simulasi
      </a>
    </div>

    {/* FOOTER CONTENT */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-t
                    border-slate-700 pt-12">

      {/* BRAND */}
      <div>
        <h4 className="text-lg font-serif text-[#D4AF37] mb-3">
          AKSARAYA
        </h4>
        <p className="text-sm leading-relaxed">
          Aksaraya – Pendamping setia dalam setiap perjuangan intelektual.
          Berlandaskan tradisi, berorientasi pada prestasi.
        </p>
      </div>

      {/* NAVIGATION */}
      <div>
        <h5 className="text-sm font-semibold text-[#F5F5DC] mb-3">
          Navigasi
        </h5>
        <ul className="space-y-2 text-sm">
          <li>
            <a href="/login" className="hover:text-[#D4AF37] transition">
              Mulai Ujian
            </a>
          </li>
          <li>
            <a href="#filosofi" className="hover:text-[#D4AF37] transition">
              Tentang Kami
            </a>
          </li>
          <li>
            <a href="#" className="hover:text-[#D4AF37] transition">
              Bantuan
            </a>
          </li>
        </ul>
      </div>

      {/* CONTACT */}
      <div>
        <h5 className="text-sm font-semibold text-[#F5F5DC] mb-3">
          Kontak
        </h5>
        <p className="text-sm">
          Email: <span className="text-[#D4AF37]">info@aksaraya.id</span>
        </p>

        <div className="flex gap-4 mt-4">
          <span className="w-8 h-8 rounded-full border border-[#D4AF37]/40
                           flex items-center justify-center text-xs
                           text-[#D4AF37]">
            IG
          </span>
          <span className="w-8 h-8 rounded-full border border-[#D4AF37]/40
                           flex items-center justify-center text-xs
                           text-[#D4AF37]">
            IN
          </span>
          <span className="w-8 h-8 rounded-full border border-[#D4AF37]/40
                           flex items-center justify-center text-xs
                           text-[#D4AF37]">
            X
          </span>
        </div>
      </div>
    </div>

    {/* COPYRIGHT */}
    <div className="text-center text-xs text-slate-500 mt-12">
      © {new Date().getFullYear()} Aksaraya. Seluruh hak cipta dilindungi.
    </div>
  </div>
</footer>

    </div>
  );
}
