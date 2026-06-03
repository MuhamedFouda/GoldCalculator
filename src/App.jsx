import { useState, useEffect } from "react";

export default function App() {
  const [goldData, setGoldData] = useState(null);
  const [goldError, setGoldError] = useState("");
  const [weight, setWeight] = useState(1);
  const [makingCharge, setMakingCharge] = useState(0);
  const [selectedKarat, setSelectedKarat] = useState(21);

  useEffect(() => {
    const fetchGoldPrice = async () => {
      try {
        const goldRes = await fetch("https://api.gold-api.com/price/XAU/USD");
        if (!goldRes.ok) throw new Error("فشل في جلب سعر الذهب");
        const goldDataRaw = await goldRes.json();

        const fxRes = await fetch(
          "https://api.exchangerate.host/latest?base=USD&symbols=EGP",
        );
        if (!fxRes.ok) throw new Error("فشل في جلب سعر الصرف");
        const fxData = await fxRes.json();

        const xauUsd = goldDataRaw.price;
        const usdEgp = fxData.rates?.EGP || 50;
        const priceEgp = xauUsd * usdEgp;
        const price_gram_24k = priceEgp / 31.1034768;

        setGoldData({
          price: priceEgp,
          price_gram_24k,
          price_gram_21k: price_gram_24k * (21 / 24),
          price_gram_18k: price_gram_24k * (18 / 24),
        });
        setGoldError("");
      } catch (err) {
        setGoldError(err.message || "حدث خطأ في الاتصال بالخادم");
      }
    };

    fetchGoldPrice();
    const interval = setInterval(fetchGoldPrice, 10000);
    return () => clearInterval(interval);
  }, []);

  const fmt = (n) =>
    typeof n === "number" && !isNaN(n)
      ? new Intl.NumberFormat("ar-EG", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(n)
      : "—";

  const getPrice = (k) => (goldData ? fmt(goldData[`price_gram_${k}k`]) : "—");

  const calcTotal = () => {
    if (!goldData) return "—";
    const p = goldData[`price_gram_${selectedKarat}k`] || 0;
    const m = makingCharge === "" ? 0 : Number(makingCharge);
    const w = weight === "" ? 0 : Number(weight);
    return fmt((p + m) * w);
  };

  const karats = [
    { k: 24, purity: "٩٩٩‰", label: "خالص" },
    { k: 21, purity: "٨٧٥‰", label: "الأكثر شيوعاً" },
    { k: 18, purity: "٧٥٠‰", label: "مشغولات" },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Cairo:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        html, body { margin: 0; padding: 0; }

        .font-display { font-family: 'Playfair Display', serif !important; }
        .font-body    { font-family: 'Cairo', sans-serif !important; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseGold {
          0%,100% { box-shadow: 0 0 0 0 rgba(212,175,55,0); }
          50%      { box-shadow: 0 0 16px 3px rgba(212,175,55,0.2); }
        }
        @keyframes spinSlow { to { transform: rotate(360deg); } }
        @keyframes shimmerSlide {
          0%   { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }

        .anim-fade-up   { animation: fadeUp 0.65s cubic-bezier(0.16,1,0.3,1) both; }
        .anim-spin      { animation: spinSlow 1.1s linear infinite; }
        .karat-pulse    { animation: pulseGold 2.8s ease-in-out infinite; }

        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }

        .card-shimmer::before {
          content: '';
          position: absolute;
          top: 0; left: 6%; right: 6%;
          height: 1px;
          background: linear-gradient(90deg,
            transparent 0%,
            rgba(212,175,55,0.5) 25%,
            rgba(248,230,130,0.95) 50%,
            rgba(212,175,55,0.5) 75%,
            transparent 100%
          );
        }

        .result-shimmer::before {
          content: '';
          position: absolute;
          top: 0; left: 12%; right: 12%;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(212,175,55,0.6), transparent);
        }

        .weight-input-wrap:focus-within {
          border-color: rgba(212,175,55,0.55) !important;
          box-shadow: 0 0 0 3px rgba(212,175,55,0.08), 0 0 12px rgba(212,175,55,0.1);
        }

        .karat-btn:active { transform: scale(0.97); }
      `}</style>

      {/* ── Page wrapper ── */}
      <div
        className="font-body relative w-full flex items-center justify-center p-2 sm:p-4"
        dir="rtl"
        style={{
          background:
            "radial-gradient(ellipse 120% 80% at 30% 20%, #1e1507 0%, #0e0a04 45%, #060402 100%)",
          height: "100dvh",
          overflow: "hidden",
        }}
      >
        {/* ── Card ── */}
        <div
          className="anim-fade-up card-shimmer relative w-full"
          style={{
            maxWidth: "440px",
            background:
              "linear-gradient(160deg, #1e1608 0%, #130e05 55%, #0e0903 100%)",
            border: "1px solid rgba(212,175,55,0.2)",
            borderRadius: "6px",
            boxShadow:
              "0 0 0 1px rgba(212,175,55,0.04), 0 16px 32px rgba(0,0,0,0.5)",
          }}
        >
          {/* Corner accents */}
          <span
            className="absolute top-0 right-0 w-3 h-3 border-t border-r"
            style={{ borderColor: "rgba(212,175,55,0.4)" }}
          />
          <span
            className="absolute top-0 left-0 w-3 h-3 border-t border-l"
            style={{ borderColor: "rgba(212,175,55,0.4)" }}
          />
          <span
            className="absolute bottom-0 right-0 w-3 h-3 border-b border-r"
            style={{ borderColor: "rgba(212,175,55,0.4)" }}
          />
          <span
            className="absolute bottom-0 left-0 w-3 h-3 border-b border-l"
            style={{ borderColor: "rgba(212,175,55,0.4)" }}
          />

          <div className="px-4 py-4 sm:px-6 sm:py-6">
            {/* ── Header ── */}
            <header className="text-center mb-4">
              <p
                className="font-display text-[9px] sm:text-[10px] tracking-[0.3em] uppercase mb-1"
                style={{ color: "rgba(212,175,55,0.4)" }}
              >
                Gold Price Calculator
              </p>
              {/* ornament */}
              <div className="flex items-center justify-center gap-2 mb-2">
                <span
                  className="h-px flex-1 max-w-[40px]"
                  style={{
                    background:
                      "linear-gradient(90deg,transparent,rgba(212,175,55,0.5))",
                  }}
                />
                <span
                  className="w-[5px] h-[5px] rotate-45 flex-shrink-0"
                  style={{
                    background: "#d4af37",
                    boxShadow: "0 0 6px rgba(212,175,55,0.6)",
                  }}
                />
                <span
                  className="h-px flex-1 max-w-[40px]"
                  style={{
                    background:
                      "linear-gradient(90deg,rgba(212,175,55,0.5),transparent)",
                  }}
                />
              </div>
              <h1
                className="font-display text-[26px] sm:text-[32px] font-bold leading-none mb-1"
                style={{
                  color: "#eacc60",
                  textShadow: "0 0 20px rgba(232,200,90,0.22)",
                }}
              >
                حاسبة الذهب
              </h1>
              <p
                className="text-[10px] tracking-[0.15em]"
                style={{ color: "rgba(212,175,55,0.35)" }}
              >
                أسعار لحظية · الجنيه المصري
              </p>
            </header>

            {/* ── Error ── */}
            {goldError && (
              <div
                className="mb-3 px-3 py-2 rounded text-xs text-center leading-relaxed"
                style={{
                  background: "rgba(180,40,40,0.14)",
                  border: "1px solid rgba(200,60,60,0.28)",
                  color: "#e87070",
                }}
              >
                ⚠ {goldError}
              </div>
            )}

            {/* ── Loading ── */}
            {!goldError && !goldData && (
              <div className="py-8 text-center">
                <div
                  className="anim-spin w-6 h-6 rounded-full mx-auto mb-3"
                  style={{
                    border: "2px solid rgba(212,175,55,0.1)",
                    borderTopColor: "rgba(212,175,55,0.65)",
                  }}
                />
                <p
                  className="text-[10px] tracking-widest"
                  style={{ color: "rgba(212,175,55,0.38)" }}
                >
                  جاري تحميل الأسعار…
                </p>
              </div>
            )}

            {/* ── Main content ── */}
            {!goldError && goldData && (
              <>
                {/* Section label */}
                <p
                  className="font-display text-[9px] tracking-[0.2em] uppercase text-center mb-2"
                  style={{ color: "rgba(212,175,55,0.38)" }}
                >
                  اختر العيار
                </p>

                {/* ── Karat cards ── */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {karats.map(({ k, purity, label }) => {
                    const active = selectedKarat === k;
                    return (
                      <button
                        key={k}
                        onClick={() => setSelectedKarat(k)}
                        className={`karat-btn relative text-center transition-all duration-300 outline-none cursor-pointer
                          ${active ? "karat-pulse -translate-y-0.5" : "hover:-translate-y-px"}`}
                        style={{
                          background: active
                            ? "linear-gradient(150deg,rgba(212,175,55,0.18) 0%,rgba(160,120,20,0.09) 100%)"
                            : "rgba(255,255,255,0.025)",
                          border: active
                            ? "1px solid rgba(212,175,55,0.6)"
                            : "1px solid rgba(212,175,55,0.13)",
                          borderRadius: "4px",
                          padding: "8px 4px 10px",
                        }}
                      >
                        {/* top highlight on active */}
                        {active && (
                          <span
                            className="absolute top-0 left-[10%] right-[10%] h-px"
                            style={{
                              background:
                                "linear-gradient(90deg,transparent,rgba(212,175,55,0.75),transparent)",
                            }}
                          />
                        )}

                        {/* Karat number */}
                        <span
                          className="font-display block font-bold leading-none mb-0.5"
                          style={{
                            fontSize: "clamp(18px, 5vw, 22px)",
                            color: active ? "#ead55e" : "#c49e28",
                          }}
                        >
                          {k}
                        </span>

                        {/* "عيار" label */}
                        <span
                          className="block text-[8px] sm:text-[9px] tracking-widest uppercase mb-1.5"
                          style={{ color: "rgba(212,175,55,0.35)" }}
                        >
                          عيار
                        </span>

                        {/* ── Price per gram ── */}
                        <div className="flex flex-col items-center gap-0">
                          <span
                            className="font-body font-600 leading-tight"
                            style={{
                              fontSize: "clamp(11px, 3vw, 13px)",
                              color: active
                                ? "#f0d870"
                                : "rgba(220,185,80,0.85)",
                              fontWeight: 600,
                              wordBreak: "break-all",
                            }}
                          >
                            {getPrice(k)}
                          </span>
                          <span
                            className="text-[8px] sm:text-[9px]"
                            style={{ color: "rgba(212,175,55,0.42)" }}
                          >
                            ج.م / جرام
                          </span>
                        </div>

                        {/* purity & label */}
                        <div className="mt-1 flex flex-col items-center gap-0">
                          <span
                            className="font-display italic text-[8px] sm:text-[9px]"
                            style={{ color: "rgba(212,175,55,0.28)" }}
                          >
                            {purity}
                          </span>
                          {active && (
                            <span
                              className="text-[7px] sm:text-[8px] tracking-wide"
                              style={{ color: "rgba(212,175,55,0.5)" }}
                            >
                              {label}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* ── Divider ── */}
                <div className="flex items-center gap-3 mb-3">
                  <span
                    className="flex-1 h-px"
                    style={{ background: "rgba(212,175,55,0.1)" }}
                  />
                  <span
                    style={{ color: "rgba(212,175,55,0.25)", fontSize: "7px" }}
                  >
                    ◆
                  </span>
                  <span
                    className="flex-1 h-px"
                    style={{ background: "rgba(212,175,55,0.1)" }}
                  />
                </div>

                {/* ── Inputs: Weight & Making Charge ── */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {/* Weight */}
                  <div>
                    <label
                      className="block text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-center mb-1.5"
                      style={{ color: "rgba(212,175,55,0.38)" }}
                    >
                      الوزن
                    </label>
                    <div
                      className="weight-input-wrap flex items-center overflow-hidden transition-all duration-200"
                      style={{
                        background: "rgba(255,255,255,0.025)",
                        border: "1px solid rgba(212,175,55,0.18)",
                        borderRadius: "4px",
                      }}
                    >
                      <span
                        className="font-display flex-shrink-0 flex items-center justify-center text-[10px] sm:text-xs tracking-widest"
                        style={{
                          color: "rgba(212,175,55,0.42)",
                          borderLeft: "1px solid rgba(212,175,55,0.1)",
                          height: "40px",
                          padding: "0 8px",
                          minWidth: "36px",
                        }}
                      >
                        جرام
                      </span>
                      <input
                        type="number"
                        value={weight}
                        onChange={(e) =>
                          setWeight(
                            e.target.value === "" ? "" : Number(e.target.value),
                          )
                        }
                        min="0"
                        step="0.01"
                        placeholder="0"
                        className="font-display flex-1 bg-transparent border-none outline-none text-center font-light w-full"
                        style={{
                          color: "#e8c85a",
                          direction: "ltr",
                          height: "40px",
                          fontSize: "clamp(18px, 5vw, 24px)",
                          letterSpacing: "0.02em",
                        }}
                      />
                    </div>
                  </div>

                  {/* Making Charge */}
                  <div>
                    <label
                      className="block text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-center mb-1.5"
                      style={{ color: "rgba(212,175,55,0.38)" }}
                    >
                      المصنعية للجرام
                    </label>
                    <div
                      className="weight-input-wrap flex items-center overflow-hidden transition-all duration-200"
                      style={{
                        background: "rgba(255,255,255,0.025)",
                        border: "1px solid rgba(212,175,55,0.18)",
                        borderRadius: "4px",
                      }}
                    >
                      <span
                        className="font-display flex-shrink-0 flex items-center justify-center text-[10px] sm:text-xs tracking-widest"
                        style={{
                          color: "rgba(212,175,55,0.42)",
                          borderLeft: "1px solid rgba(212,175,55,0.1)",
                          height: "40px",
                          padding: "0 8px",
                          minWidth: "36px",
                        }}
                      >
                        ج.م
                      </span>
                      <input
                        type="number"
                        value={makingCharge}
                        onChange={(e) =>
                          setMakingCharge(
                            e.target.value === "" ? "" : Number(e.target.value),
                          )
                        }
                        min="0"
                        step="0.01"
                        placeholder="0"
                        className="font-display flex-1 bg-transparent border-none outline-none text-center font-light w-full"
                        style={{
                          color: "#e8c85a",
                          direction: "ltr",
                          height: "40px",
                          fontSize: "clamp(18px, 5vw, 24px)",
                          letterSpacing: "0.02em",
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* ── Result box ── */}
                <div
                  className="result-shimmer relative text-center overflow-hidden"
                  style={{
                    background:
                      "linear-gradient(135deg,rgba(212,175,55,0.1) 0%,rgba(160,120,20,0.05) 100%)",
                    border: "1px solid rgba(212,175,55,0.26)",
                    borderRadius: "4px",
                    padding: "12px 10px 16px",
                  }}
                >
                  <p
                    className="text-[9px] sm:text-[10px] tracking-[0.15em] uppercase mb-2 leading-relaxed"
                    style={{ color: "rgba(212,175,55,0.42)" }}
                  >
                    إجمالي السعر &nbsp;·&nbsp; {weight || 0} جرام &nbsp;·&nbsp;
                    عيار {selectedKarat}
                  </p>

                  {/* ── Total price ── */}
                  <p
                    className="font-display font-bold leading-none mb-2"
                    style={{
                      color: "#f5dd6e",
                      textShadow: "0 0 30px rgba(245,221,110,0.25)",
                      letterSpacing: "-0.01em",
                      fontSize: "clamp(26px, 8vw, 42px)",
                      wordBreak: "break-all",
                    }}
                  >
                    {calcTotal()}
                  </p>

                  <p
                    className="font-display font-light tracking-[0.15em] text-xs"
                    style={{ color: "rgba(212,175,55,0.45)" }}
                  >
                    جنيه مصري
                  </p>
                </div>

                {/* ── Footer ── */}
                <div className="flex items-center justify-center gap-2 mt-3">
                  <span
                    className="w-1 h-1 rounded-full"
                    style={{ background: "rgba(212,175,55,0.2)" }}
                  />
                  <span
                    className="text-[8px] tracking-[0.15em] uppercase"
                    style={{ color: "rgba(212,175,55,0.22)" }}
                  >
                    يتجدد كل ١٠ ثوانٍ
                  </span>
                  <span
                    className="w-1 h-1 rounded-full"
                    style={{ background: "rgba(212,175,55,0.2)" }}
                  />
                </div>
              </>
            )}
          </div>
          {/* Watermark */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2  pointer-events-none select-none z-0">
            <span
              className="font-display text-[10px] sm:text-[11px] tracking-[0.25em] text-[#f7f7f7]"
              style={{ letterSpacing: "0.2em" }}
            >
              Eng. Muhamed Fouda
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
