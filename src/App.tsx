import React, { useState, useEffect } from "react";
import { 
  Cpu, 
  Dna, 
  Bot as BotIcon, 
  Zap, 
  Rocket, 
  Send, 
  RefreshCw, 
  Clock, 
  Check, 
  AlertCircle, 
  Info, 
  Sparkles,
  ExternalLink,
  Brain,
  Boxes
} from "lucide-react";
import { NewsItem, BotStatus, DashboardData } from "./types";
import QuantumBackground from "./components/QuantumBackground";

export default function App() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [botStatus, setBotStatus] = useState<BotStatus | null>(null);
  const [nextScheduledTime, setNextScheduledTime] = useState<string>("10:00 МСК");
  const [loading, setLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [clockCollapsed, setClockCollapsed] = useState<boolean>(false);
  const [fixedTimeText, setFixedTimeText] = useState<string>("");
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const defaultCategories = [
    { code: "all", label: "ВСЁ", icon: Sparkles },
    { code: "agentic", label: "ВЛАСТЬ АГЕНТОВ", icon: BotIcon },
    { code: "tools", label: "АРСЕНАЛ СИНТЕТИКОВ", icon: Boxes },
    { code: "philosophy", label: "ФИЛОСОФИЯ ИИ", icon: Brain },
    { code: "hc", label: "СВЕРХВЫЧИСЛЕНИЯ", icon: Cpu },
    { code: "bio", label: "ВЗЛОМ БИОЛОГИИ", icon: Dna },
    { code: "energy", label: "ЭНЕРГИЯ ЗЕМЛИ", icon: Zap },
    { code: "orbital", label: "ОРБИТАЛЬНАЯ ГОНКА", icon: Rocket }
  ];

  const [orderedCategories, setOrderedCategories] = useState<typeof defaultCategories>([]);
  const [draggedCategoryCode, setDraggedCategoryCode] = useState<string | null>(null);

  // Load dashboard data on mount and manage categories order
  useEffect(() => {
    fetchDashboardData();
    
    // Auto-update every 10 seconds to keep fresh if generating
    const interval = setInterval(fetchDashboardData, 15000);

    // Initialize category order
    try {
      const savedOrder = localStorage.getItem("ql_categories_order2");
      if (savedOrder) {
        const codes = JSON.parse(savedOrder) as string[];
        const reconstructed = codes
          .map(code => defaultCategories.find(c => c.code === code))
          .filter(Boolean) as typeof defaultCategories;

        // Add any missing categories
        defaultCategories.forEach(cat => {
          if (!reconstructed.some(r => r.code === cat.code)) {
            reconstructed.push(cat);
          }
        });
        setOrderedCategories(reconstructed);
      } else {
        setOrderedCategories(defaultCategories);
      }
    } catch (e) {
      setOrderedCategories(defaultCategories);
    }

    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await fetch("/api/dashboard");
      if (!res.ok) throw new Error("Не удалось загрузить данные дашборда");
      const data: DashboardData = await res.json();
      setNews(data.news);
      setBotStatus(data.botStatus);
      setNextScheduledTime(data.nextScheduledTime);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Ошибка соединения с квантовым сервером. Попробуйте обновить страницу.");
    } finally {
      setLoading(false);
    }
  };

  const handleCollapseClock = () => {
    if (clockCollapsed) return;
    setClockCollapsed(true);
    const now = new Date();
    const formatted = now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setFixedTimeText(`${formatted} ЗАФИКСИРОВАНО`);
  };

  const handleRefresh = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await fetchDashboardData();
      setSuccess("Квантовое поле успешно обновлено.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError("Не удалось обновить данные обсерватории.");
    } finally {
      setLoading(false);
    }
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, code: string) => {
    e.dataTransfer.setData("text/plain", code);
    setDraggedCategoryCode(code);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetCode: string) => {
    e.preventDefault();
    const draggedCode = e.dataTransfer.getData("text/plain") || draggedCategoryCode;
    if (!draggedCode || draggedCode === targetCode) return;

    const sourceIdx = orderedCategories.findIndex(c => c.code === draggedCode);
    const targetIdx = orderedCategories.findIndex(c => c.code === targetCode);
    if (sourceIdx === -1 || targetIdx === -1) return;

    const updated = [...orderedCategories];
    const [removed] = updated.splice(sourceIdx, 1);
    updated.splice(targetIdx, 0, removed);

    setOrderedCategories(updated);
    localStorage.setItem("ql_categories_order2", JSON.stringify(updated.map(c => c.code)));
    setDraggedCategoryCode(null);
  };

  const handleDragEnd = () => {
    setDraggedCategoryCode(null);
  };

  // Helper to count news by category
  const getCategoryCount = (code: string) => {
    if (code === "all") return news.length;
    return news.filter(item => item.categoryCode === code).length;
  };

  const filteredNews = activeCategory === "all" 
    ? news 
    : news.filter(item => item.categoryCode === activeCategory);

  const getCategoryColor = (code: string) => {
    switch (code) {
      case "hc": return "text-[#5dcaa5] border-[#5dcaa5]/30 bg-[#5dcaa5]/5";
      case "bio": return "text-[#a47ee0] border-[#a47ee0]/30 bg-[#a47ee0]/5";
      case "agentic": return "text-[#4a90a4] border-[#4a90a4]/30 bg-[#4a90a4]/5";
      case "energy": return "text-[#d8985a] border-[#d8985a]/30 bg-[#d8985a]/5";
      case "orbital": return "text-[#7f77dd] border-[#7f77dd]/30 bg-[#7f77dd]/5";
      case "philosophy": return "text-[#e57ea1] border-[#e57ea1]/30 bg-[#e57ea1]/5";
      case "tools": return "text-[#4cb5ff] border-[#4cb5ff]/30 bg-[#4cb5ff]/5";
      default: return "text-gray-400 border-gray-700 bg-gray-800/10";
    }
  };

  const getMarkerColor = (code: string) => {
    switch (code) {
      case "hc": return "#5dcaa5";
      case "bio": return "#a47ee0";
      case "agentic": return "#4a90a4";
      case "energy": return "#d8985a";
      case "orbital": return "#7f77dd";
      case "philosophy": return "#e57ea1";
      case "tools": return "#4cb5ff";
      default: return "#4a90a4";
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0d10] text-[#e8eaed] font-sans selection:bg-[#4a90a4]/30 selection:text-white" id="main-container">
      {/* Quantum Animated Background */}
      <QuantumBackground />

      {/* Background glow effects */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-[#4a90a4]/5 rounded-full blur-[120px] pointer-events-none" id="bg-glow-1"></div>
      <div className="fixed bottom-0 right-1/4 w-[600px] h-[600px] bg-[#7f77dd]/3 rounded-full blur-[140px] pointer-events-none" id="bg-glow-2"></div>

      <div className="max-w-4xl mx-auto px-4 py-8 relative z-10" id="content-wrapper">
        {/* Top Header */}
        <header className="border-b border-[#1d2128] pb-8 mb-8" id="main-header">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6" id="header-grid">
            <div id="header-brand">
              <div 
                className="font-mono text-xs tracking-[0.25em] text-[#5b6470] mb-2 flex items-center gap-2 cursor-pointer hover:text-[#5dcaa5] transition-colors" 
                id="header-sub"
                onClick={handleRefresh}
                title="Обновить данные обсерватории"
              >
                <span>QL // OBSERVATION DECK</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#5dcaa5] animate-pulse"></span>
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-medium tracking-tight text-[#e8eaed] lowercase" id="logo-title">
                quantum leak
              </h1>
              <p className="mt-3 text-xs md:text-sm text-[#8a929d] font-mono max-w-lg leading-relaxed" id="logo-desc">
                QL — автономный AI-дайджест. источник всегда указан, истина — в ссылке
              </p>

              {/* Minimalist, clean Telegram link directly under description */}
              <div className="mt-5 flex flex-wrap items-center gap-3" id="tg-clean-bar">
                <a 
                  href={botStatus?.hasToken ? `https://t.me/${botStatus.username}` : "#"} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-mono transition-all duration-300 ${
                    botStatus?.hasToken 
                      ? "border-[#4a90a4]/30 hover:border-[#4a90a4] bg-[#4a90a4]/5 text-[#cfe8ee] hover:text-white" 
                      : "border-gray-800 bg-gray-900/40 text-gray-500 pointer-events-none"
                  }`}
                  id="tg-clean-link"
                >
                  <Send className="w-3.5 h-3.5 text-[#4a90a4]" />
                  <span>подписаться в Telegram</span>
                </a>

                <span className="text-xs font-mono text-[#4a5560]">
                  активных наблюдателей: <strong className="text-[#cfe8ee]">{botStatus?.subscribersCount ?? 0}</strong>
                </span>
              </div>
            </div>

            {/* Interactive Quantum Clock */}
            <div className="flex flex-col items-center bg-[#13161b]/80 border border-[#232830] rounded-xl p-4 min-w-[180px] backdrop-blur-sm shadow-xl" id="clock-container">
              <svg 
                id="qclock" 
                width="80" 
                height="80" 
                viewBox="0 0 220 220" 
                onClick={handleCollapseClock}
                className="cursor-pointer group"
                role="img"
              >
                <title>Часы в квантовой суперпозиции</title>
                <circle cx="110" cy="110" r="100" fill="none" stroke="#232830" strokeWidth="2.5" />
                
                {/* Clock Ticks */}
                {[...Array(12)].map((_, i) => {
                  const angle = (i * 30 * Math.PI) / 180;
                  const x1 = 110 + 88 * Math.sin(angle);
                  const y1 = 110 - 88 * Math.cos(angle);
                  const x2 = 110 + 98 * Math.sin(angle);
                  const y2 = 110 - 98 * Math.cos(angle);
                  return (
                    <line 
                      key={i} 
                      x1={x1.toFixed(1)} 
                      y1={y1.toFixed(1)} 
                      x2={x2.toFixed(1)} 
                      y2={y2.toFixed(1)} 
                      stroke="#2c323b" 
                      strokeWidth="3.5" 
                    />
                  );
                })}

                {/* Quantum Superposition Ghost Hands */}
                {!clockCollapsed && (
                  <>
                    <g className="ghost1" style={{ transformOrigin: "110px 110px" }}>
                      <line x1="110" y1="110" x2="110" y2="45" stroke="#5dcaa5" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
                    </g>
                    <g className="ghost2" style={{ transformOrigin: "110px 110px" }}>
                      <line x1="110" y1="110" x2="110" y2="55" stroke="#d8985a" strokeWidth="4" strokeLinecap="round" opacity="0.45" />
                    </g>
                    <g className="ghost3" style={{ transformOrigin: "110px 110px" }}>
                      <line x1="110" y1="110" x2="160" y2="110" stroke="#7f77dd" strokeWidth="4" strokeLinecap="round" opacity="0.4" />
                    </g>
                  </>
                )}

                {/* Collapsed Real Time Hands */}
                {clockCollapsed && (
                  <>
                    <g style={{ transformOrigin: "110px 110px", transform: `rotate(${(new Date().getHours() % 12) * 30 + new Date().getMinutes() * 0.5}deg)` }}>
                      <line x1="110" y1="110" x2="110" y2="65" stroke="#e8eaed" strokeWidth="6" strokeLinecap="round" />
                    </g>
                    <g style={{ transformOrigin: "110px 110px", transform: `rotate(${new Date().getMinutes() * 6}deg)` }}>
                      <line x1="110" y1="110" x2="110" y2="45" stroke="#cfd3d9" strokeWidth="4" strokeLinecap="round" />
                    </g>
                    <g style={{ transformOrigin: "110px 110px", transform: `rotate(${new Date().getSeconds() * 6}deg)` }}>
                      <line x1="110" y1="110" x2="110" y2="40" stroke="#4a90a4" strokeWidth="2" strokeLinecap="round" />
                    </g>
                  </>
                )}

                <circle cx="110" cy="110" r="8" fill="#e8eaed" />
              </svg>

              <div className="mt-3 text-center" id="clock-status-box">
                <span className="font-mono text-[9.5px] tracking-wide text-[#8a929d] block" id="qclabel">
                  время существует во всех направлениях
                </span>
                {!clockCollapsed ? (
                  <span className="text-[8px] text-[#4a90a4]/70 font-mono mt-1 block animate-pulse">
                    [кликни по часам для фиксации]
                  </span>
                ) : (
                  <span className="text-[9px] text-[#5dcaa5] font-mono mt-1 block">
                    {fixedTimeText}
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Status Messages */}
        {error && (
          <div className="mb-6 bg-red-950/20 border border-red-900/30 text-red-400 p-4 rounded-xl text-xs font-mono flex items-start gap-2.5" id="error-msg-box">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Ошибка системы:</p>
              <p className="mt-1 opacity-90">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 p-4 rounded-xl text-xs font-mono flex items-start gap-2.5" id="success-msg-box">
            <Check className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium">Успешно завершено:</p>
              <p className="mt-1 opacity-90">{success}</p>
            </div>
          </div>
        )}

        {/* Interactive Categories Tabs */}
        <section className="mb-8 w-full" id="categories-section">
          <div className="flex justify-between items-center mb-2 px-1">
            <span className="text-[10px] font-mono text-[#4a5560] tracking-wider uppercase">
              Разделы дайджеста [зажмите и перетащите для изменения порядка]
            </span>
          </div>
          <div className="flex flex-wrap gap-2 md:gap-3 pb-2 pt-1 px-1" id="categories-tabs-scroll">
            {orderedCategories.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.code;
              const isBeingDragged = draggedCategoryCode === cat.code;
              return (
                <button
                  key={cat.code}
                  onClick={() => setActiveCategory(cat.code)}
                  draggable
                  onDragStart={(e) => handleDragStart(e, cat.code)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, cat.code)}
                  onDragEnd={handleDragEnd}
                  className={`flex items-center gap-2 font-mono text-[11px] tracking-wide px-4 py-2.5 rounded-lg border transition-all duration-300 whitespace-nowrap cursor-grab active:cursor-grabbing select-none ${
                    isActive 
                      ? "border-[#4a90a4] bg-[#4a90a4]/10 text-[#cfe8ee]" 
                      : "border-[#232830] bg-[#13161b] text-[#8a929d] hover:border-gray-700 hover:text-white"
                  } ${isBeingDragged ? "opacity-40 border-dashed border-[#4a90a4]" : ""}`}
                  id={`tab-${cat.code}`}
                  title="Перетащите вкладку влево или вправо, чтобы изменить порядок"
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-[#4a90a4]" : "text-gray-500"}`} />
                  <span>{cat.label}</span>
                  <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded ml-1 font-mono ${isActive ? "bg-[#4a90a4]/20 text-[#4a90a4]" : "bg-gray-800/40 text-gray-500"}`}>
                    {getCategoryCount(cat.code)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Dashboard News Feed */}
        <main id="news-feed">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4" id="loader">
              <RefreshCw className="w-8 h-8 text-[#4a90a4] animate-spin" />
              <p className="font-mono text-xs text-[#8a929d] tracking-widest uppercase">Получение квантовых метаданных...</p>
            </div>
          ) : filteredNews.length === 0 ? (
            <div className="text-center py-16 border border-[#232830] border-dashed rounded-xl" id="empty-state">
              <Info className="w-8 h-8 text-gray-600 mx-auto mb-3" />
              <h3 className="font-mono text-sm text-[#8a929d] uppercase tracking-wider">Квантовый вакуум</h3>
              <p className="text-xs text-gray-600 max-w-xs mx-auto mt-2 font-mono leading-relaxed">
                Новости в этой категории пока отсутствуют. Автоматическая генерация запускается ежедневно в 10:00 МСК.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-5" id="news-list">
              {filteredNews.map((item) => {
                const isExpanded = expandedCardId === item.id;
                const isNew = item.date === new Date().toLocaleString("en-US", { timeZone: "Europe/Moscow" }).split(",")[0] || item.id.startsWith("seed") === false;
                
                return (
                  <article 
                    key={item.id}
                    onClick={() => setExpandedCardId(isExpanded ? null : item.id)}
                    className={`qcard group ${isExpanded ? "settled border-[#4a6a7a]/60 shadow-lg shadow-[#4a90a4]/5 bg-[#161a22]" : "swaying hover:border-gray-700 hover:shadow-md"}`}
                    id={`card-${item.id}`}
                  >
                    {/* Card Header */}
                    <div className="flex justify-between items-center mb-4" id={`card-header-${item.id}`}>
                      <span className={`font-mono text-[10px] tracking-wider px-2 py-0.5 rounded border ${getCategoryColor(item.categoryCode)}`} id={`card-badge-${item.id}`}>
                        {item.categoryName}
                      </span>
                      
                      <div className="flex items-center gap-2 font-mono text-[10px] text-[#454c56] group-hover:text-gray-400 transition-colors duration-300" id={`card-meta-${item.id}`}>
                        {isNew && (
                          <div className="flex items-center gap-1" id={`card-new-${item.id}`}>
                            <span className="newdot"></span>
                            <span className="newtag">новое</span>
                          </div>
                        )}
                        <span>{item.time}</span>
                        <span className="text-gray-800">·</span>
                        <span>{item.date}</span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <h2 className="text-lg md:text-xl font-medium text-[#e8eaed] leading-snug group-hover:text-white transition-colors duration-300" id={`card-title-${item.id}`}>
                      {item.title}
                    </h2>

                    <p className="text-xs md:text-sm text-[#8a929d] mt-3.5 leading-relaxed group-hover:text-[#a5b0be] transition-colors duration-300" id={`card-teaser-${item.id}`}>
                      {item.teaser}
                    </p>

                    {/* Accordion Expansion Detail Section */}
                    <div 
                      className={`overflow-hidden transition-all duration-[800ms] ${isExpanded ? "opacity-100" : "opacity-0"}`}
                      style={{ 
                        maxHeight: isExpanded ? "1200px" : "0px", 
                        transitionTimingFunction: "cubic-bezier(0.19, 1, 0.22, 1)" 
                      }}
                      id={`card-details-wrapper-${item.id}`}
                    >
                      {/* Bold "Audacity" Section */}
                      <div className="qrow show mt-5 pt-4 border-t border-[#1d2128]" id={`card-audacity-section-${item.id}`}>
                        <h4 className="font-mono text-[10px] tracking-widest text-[#d8985a] mb-2 font-semibold">В ЧЁМ ДЕРЗОСТЬ</h4>
                        <div className="flex flex-col gap-3">
                          {item.audacity.split("\n").map((line) => line.trim()).filter((line) => line.length > 0).map((line, idx) => (
                            <div key={idx} className="flex text-xs md:text-sm text-[#aab1ba] leading-relaxed gap-2.5">
                              <span className="w-1 h-1 rounded-full bg-[#d8985a] mt-2 flex-shrink-0"></span>
                              <p>{line.replace(/^[\s*\-•·\d\.]+\s*/, "").trim()}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Future Impact Section */}
                      <div className="qrow show mt-4 pt-4 border-t border-[#1d2128]" id={`card-impact-section-${item.id}`}>
                        <h4 className="font-mono text-[10px] tracking-widest text-[#5dcaa5] mb-2 font-semibold">ВЛИЯНИЕ НА БУДУЩЕЕ</h4>
                        <div className="flex flex-col gap-3">
                          {item.futureImpact.split("\n").map((line) => line.trim()).filter((line) => line.length > 0).map((line, idx) => (
                            <div key={idx} className="flex text-xs md:text-sm text-[#aab1ba] leading-relaxed gap-2.5">
                              <span className="w-1 h-1 rounded-full bg-[#5dcaa5] mt-2 flex-shrink-0"></span>
                              <p>{line.replace(/^[\s*\-•·\d\.]+\s*/, "").trim()}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Source Link */}
                      <div className="qrow show mt-4 flex items-center justify-between pt-2" id={`card-source-section-${item.id}`}>
                        <span className="font-mono text-[10px] text-gray-600">научный источник</span>
                        <a 
                          href={item.source.includes("http") ? item.source : "https://nature.com"} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          onClick={(e) => e.stopPropagation()}
                          className="font-mono text-[10px] text-[#4a90a4] hover:text-[#cfe8ee] hover:underline flex items-center gap-1 transition-colors"
                          id={`card-source-link-${item.id}`}
                        >
                          → {item.source}
                        </a>
                      </div>
                    </div>

                    {/* Expand/Collapse prompt on hover when closed */}
                    {!isExpanded && (
                      <div className="text-[9px] text-[#4a5560] font-mono text-right mt-3 opacity-0 group-hover:opacity-100 transition-opacity" id={`card-hint-${item.id}`}>
                        [развернуть детали открытия]
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-[#1d2128] text-center" id="main-footer">
          <p className="font-mono text-[10px] text-[#4a5560] tracking-widest uppercase">
            QUANTUM LEAK // {new Date().getFullYear()} // АВТОНОМНАЯ НАУЧНАЯ СТАНЦИЯ
          </p>
        </footer>
      </div>
    </div>
  );
}
