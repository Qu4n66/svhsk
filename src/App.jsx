// hsk5-vocab-app.jsx — React 18 + Tailwind CDN + lucide-react
// Ink & Vermilion design system
import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen, Layers, Brain, Gamepad2,
  ChevronLeft, ChevronRight, Shuffle, Search,
  Lightbulb, Trophy, Volume2, RotateCcw,
  Check, X, Sparkles, Filter, Home
} from 'lucide-react';
import { VOCAB } from './vocab.js';

// ─── HELPERS ─────────────────────────────────────────────────────────────────
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const speak   = (text) => {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN'; u.rate = 0.85;
  window.speechSynthesis.speak(u);
};

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const TOTAL = VOCAB.length;

const PALETTE = {
  bg:       '#0B0D12',
  card:     '#12151C',
  elevated: '#1B2029',
  border:   '#1F2530',
  gold:     '#D4A574',
  red:      '#E5484D',
  jade:     '#6EE7B7',
  paper:    '#E8E4D8',
  muted:    '#8B8475',
};

// ─── ICONS (SVG inline, no emoji) ────────────────────────────────────────────
const Icon = ({ name, size = 18, color, className = '' }) => {
  const style = { width: size, height: size, color: color || PALETTE.paper };
  const defs = {
    hsk5: (
      <svg viewBox="0 0 40 40" fill="none" style={style}>
        <rect width="40" height="40" rx="8" fill={PALETTE.gold}/>
        <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle"
          fontSize="18" fontWeight="700" fill={PALETTE.bg} fontFamily="serif">五</text>
        <text x="50%" y="82%" dominantBaseline="middle" textAnchor="middle"
          fontSize="9" fontWeight="600" fill={PALETTE.bg} fontFamily="sans-serif">HSK5</text>
      </svg>
    ),
  };
  return defs[name] || null;
};

// ─── WATERMARK ───────────────────────────────────────────────────────────────
const Watermark = ({ char }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden z-0"
  >
    <span
      style={{
        fontFamily: "'Noto Serif SC', serif",
        fontSize: 'clamp(160px, 32vw, 340px)',
        fontWeight: '700',
        color: PALETTE.paper,
        opacity: '0.04',
        transform: 'rotate(-6deg)',
        lineHeight: '1',
        whiteSpace: 'nowrap',
        userSelect: 'none',
      }}
    >
      {char || VOCAB[0]?.w}
    </span>
  </div>
);

// ─── SCORE BADGE ─────────────────────────────────────────────────────────────
const ScoreBadge = ({ score }) => (
  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
    style={{ background: PALETTE.elevated, border: `1px solid ${PALETTE.border}` }}>
    <Trophy size={14} color={PALETTE.gold}/>
    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: PALETTE.gold, fontWeight: '500' }}>
      {score}
    </span>
  </div>
);

// ─── NAV CHIP ─────────────────────────────────────────────────────────────────
const NavChip = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group"
    style={{
      background: active ? `${PALETTE.gold}18` : 'transparent',
      color: active ? PALETTE.gold : PALETTE.muted,
      border: `1px solid ${active ? `${PALETTE.gold}50` : 'transparent'}`,
    }}
  >
    {icon}
    <span>{label}</span>
  </button>
);

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const Sidebar = ({ mode, setMode, search, setSearch, score, filteredCount }) => {
  const navs = [
    { id: 'deep',   label: 'Học sâu',   Icon: <BookOpen size={17}/> },
    { id: 'flash',  label: 'Flashcard',  Icon: <Layers size={17}/> },
    { id: 'quiz',   label: 'Trắc nghiệm', Icon: <Brain size={17}/> },
    { id: 'blast',  label: 'Block Blast', Icon: <Gamepad2 size={17}/> },
  ];
  return (
    <aside
      className="hidden lg:flex flex-col w-[280px] min-h-screen sticky top-0 pt-6 pb-8 px-4 gap-6 shrink-0"
      style={{ background: PALETTE.card, borderRight: `1px solid ${PALETTE.border}` }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-2">
        <Icon name="hsk5" size={40}/>
        <div>
          <div style={{ fontFamily: "'Noto Serif SC', serif", fontWeight: 700, fontSize: 20, color: PALETTE.paper }}>HSK 5</div>
          <div style={{ fontSize: 11, color: PALETTE.muted, fontFamily: "'Inter', sans-serif" }}>Từ vựng 60 bài</div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" color={PALETTE.muted}/>
        <input
          type="text" placeholder="Tìm chữ Hán, pinyin, nghĩa…"
          value={search} onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm rounded-xl outline-none transition-all"
          style={{
            background: PALETTE.bg, color: PALETTE.paper, border: `1px solid ${PALETTE.border}`,
            fontFamily: "'Inter', sans-serif",
          }}
          onFocus={e => e.target.style.borderColor = `${PALETTE.gold}60`}
          onBlur={e => e.target.style.borderColor = PALETTE.border}
        />
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        {navs.map(n => (
          <NavChip key={n.id} {...n} active={mode === n.id} onClick={() => setMode(n.id)}/>
        ))}
      </nav>

      {/* Progress */}
      <div className="mt-auto flex flex-col gap-2">
        <div className="flex justify-between text-xs" style={{ color: PALETTE.muted, fontFamily: "'Inter', sans-serif" }}>
          <span>Đã học</span>
          <span style={{ color: PALETTE.gold, fontFamily: "'JetBrains Mono', monospace" }}>{filteredCount}/{TOTAL} từ</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: PALETTE.elevated }}>
          <div className="h-full rounded-full transition-all duration-500"
            style={{ width: `${(filteredCount / TOTAL) * 100}%`, background: PALETTE.gold }}/>
        </div>
        <ScoreBadge score={score}/>
      </div>
    </aside>
  );
};

// ─── DEEP DIVE ────────────────────────────────────────────────────────────────
const DeepDive = ({ allVocab, search, onScore, onChar }) => {
  const [idx, setIdx] = useState(0);
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    let list = allVocab;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(v =>
        v.w.includes(q) || v.p.includes(q) || v.v.toLowerCase().includes(q)
      );
    }
    if (filter === 'tip') list = list.filter(v => v.tip && !v.tip.includes('Dùng pinyin'));
    if (filter === 'collo') list = list.filter(v => v.collo?.length > 0);
    return list;
  }, [allVocab, search, filter]);

  const vocab = filtered[idx] || filtered[0];
  useEffect(() => { if (vocab) onChar(vocab.w); }, [vocab]);

  const go = (d) => setIdx(i => Math.max(0, Math.min(filtered.length - 1, i + d)));

  const chips = [
    { id: 'all', label: 'Tất cả' },
    { id: 'tip', label: 'Có mẹo nhớ' },
    { id: 'collo', label: 'Có collocation' },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 h-full min-h-0 min-w-0">
      {/* Word list */}
      <div className="w-full lg:w-80 shrink-0 min-w-0 flex flex-col gap-3 max-h-60 lg:max-h-none overflow-hidden">
        {/* Filter chips */}
        <div className="flex flex-wrap gap-2">
          {chips.map(c => (
            <button key={c.id} onClick={() => { setFilter(c.id); setIdx(0); }}
              className="px-3 py-1 rounded-full text-xs font-medium transition-all whitespace-nowrap"
              style={{
                background: filter === c.id ? `${PALETTE.gold}22` : PALETTE.elevated,
                color: filter === c.id ? PALETTE.gold : PALETTE.muted,
                border: `1px solid ${filter === c.id ? `${PALETTE.gold}50` : PALETTE.border}`,
              }}>
              {c.label}
            </button>
          ))}
        </div>
        {/* Virtual-ish scroll: slice visible */}
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1 pr-1"
          style={{ scrollbarWidth: 'thin', scrollbarColor: `${PALETTE.border} transparent` }}>
          {filtered.map((v, i) => (
            <button key={v.id} onClick={() => setIdx(i)}
              className="w-full text-left px-3 py-2 rounded-xl transition-all flex items-center gap-3 min-w-0"
              style={{
                background: i === filtered.indexOf(vocab) ? `${PALETTE.gold}18` : 'transparent',
                border: `1px solid ${i === filtered.indexOf(vocab) ? `${PALETTE.gold}40` : 'transparent'}`,
              }}>
              <span style={{ fontFamily: "'Noto Serif SC', serif", fontWeight: 700, fontSize: 18, color: PALETTE.paper, flexShrink: 0 }}>{v.w}</span>
              <div className="flex flex-col min-w-0">
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: PALETTE.gold }}>{v.p}</span>
                <span style={{ fontSize: 11, color: PALETTE.muted, fontFamily: "'Inter', sans-serif", overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.v}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail card */}
      {vocab && (
        <div className="w-full min-w-0 flex-1 flex flex-col gap-4 overflow-y-auto"
          style={{ scrollbarWidth: 'thin', scrollbarColor: `${PALETTE.border} transparent` }}>
          {/* Header */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between min-w-0">
            <div className="min-w-0">
              <div style={{ fontFamily: "'Noto Serif SC', serif", fontWeight: 700, fontSize: 'clamp(2.5rem, 14vw, 4rem)', color: PALETTE.paper, lineHeight: '1.1' }}>{vocab.w}</div>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1.1rem', color: PALETTE.gold, marginTop: 4 }}>{vocab.p}</div>
              <div style={{ fontSize: '0.95rem', color: PALETTE.paper, marginTop: 4, fontFamily: "'Inter', sans-serif" }}>{vocab.v}</div>
              <div style={{ fontSize: '0.85rem', color: PALETTE.muted, marginTop: 2, fontFamily: "'Inter', sans-serif", fontStyle: 'italic' }}>{vocab.zh}</div>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button onClick={() => speak(vocab.w)} className="p-2 rounded-xl transition-all hover:scale-110"
                style={{ background: PALETTE.elevated, border: `1px solid ${PALETTE.border}` }}>
                <Volume2 size={20} color={PALETTE.gold}/>
              </button>
              <button onClick={() => setIdx(i => Math.floor(Math.random() * filtered.length))}
                className="px-3 py-2 rounded-xl text-xs font-medium transition-all"
                style={{ background: PALETTE.elevated, border: `1px solid ${PALETTE.border}`, color: PALETTE.muted }}>
                <Sparkles size={16} className="inline mr-1"/>
                <span style={{ fontFamily: "'Inter', sans-serif" }}>Ngẫu nhiên</span>
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-3">
            <button onClick={() => go(-1)} disabled={idx === 0}
              className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-30"
              style={{ background: PALETTE.elevated, border: `1px solid ${PALETTE.border}`, color: PALETTE.paper }}>
              <ChevronLeft size={16}/> Trước
            </button>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: PALETTE.muted }}>
              {idx + 1} / {filtered.length}
            </span>
            <button onClick={() => go(1)} disabled={idx === filtered.length - 1}
              className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-30"
              style={{ background: PALETTE.elevated, border: `1px solid ${PALETTE.border}`, color: PALETTE.paper }}>
              Sau <ChevronRight size={16}/>
            </button>
          </div>

          {/* Example */}
          <Section title="Ví dụ thực tế">
            <div className="rounded-xl p-4" style={{ background: PALETTE.bg }}>
              <div style={{ fontFamily: "'Noto Serif SC', serif", fontSize: '1.1rem', color: PALETTE.paper, lineHeight: 1.7 }}>{vocab.ex_zh}</div>
              <div style={{ fontSize: '0.85rem', color: PALETTE.muted, marginTop: 6, fontFamily: "'Inter', sans-serif" }}>{vocab.ex_vi}</div>
            </div>
          </Section>

          {/* Syn / Ant */}
          <Section title="Đồng nghĩa / Trái nghĩa">
            <div className="flex gap-2 flex-wrap">
              {vocab.syn?.map(s => (
                <span key={s} className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ background: `${PALETTE.jade}18`, color: PALETTE.jade, border: `1px solid ${PALETTE.jade}40` }}>
                  đn: {s}
                </span>
              ))}
              {vocab.ant?.map(a => (
                <span key={a} className="px-3 py-1 rounded-full text-xs font-medium"
                  style={{ background: `${PALETTE.red}18`, color: PALETTE.red, border: `1px solid ${PALETTE.red}40` }}>
                  tn: {a}
                </span>
              ))}
              {(!vocab.syn?.length && !vocab.ant?.length) && (
                <span style={{ color: PALETTE.muted, fontSize: 12, fontFamily: "'Inter', sans-serif" }}>Chưa có dữ liệu</span>
              )}
            </div>
          </Section>

          {/* Collocations */}
          <Section title="词语搭配 / Đặt câu">
            <div className="flex flex-col gap-2">
              {vocab.collo?.map((c, i) => (
                <div key={i} className="rounded-xl overflow-hidden min-w-0" style={{ background: PALETTE.bg, border: `1px solid ${PALETTE.border}` }}>
                  <div className="px-4 py-2 flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
                    <span className="px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap shrink-0"
                      style={{ background: `${PALETTE.gold}22`, color: PALETTE.gold, fontFamily: "'JetBrains Mono', monospace" }}>
                      {c.pattern}
                    </span>
                    <span className="min-w-0 break-words" style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: PALETTE.paper }}>{c.words.join(', ')}</span>
                  </div>
                  <div className="px-4 py-3 border-t min-w-0" style={{ borderColor: PALETTE.border }}>
                    <div className="break-words" style={{ fontFamily: "'Noto Serif SC', serif", fontSize: '0.9rem', color: PALETTE.paper }}>{c.sentence_zh}</div>
                    <div className="break-words" style={{ fontSize: '0.8rem', color: PALETTE.muted, marginTop: 2, fontFamily: "'Inter', sans-serif" }}>{c.sentence_vi}</div>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Tip */}
          <Section title="Mẹo nhớ">
            <div className="flex gap-3 rounded-xl p-4"
              style={{ background: `${PALETTE.gold}10`, border: `1px solid ${PALETTE.gold}40` }}>
              <Lightbulb size={18} color={PALETTE.gold} className="shrink-0 mt-0.5"/>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.9rem', color: PALETTE.paper, lineHeight: 1.6 }}>{vocab.tip}</p>
            </div>
          </Section>
        </div>
      )}
    </div>
  );
};

const Section = ({ title, children }) => (
  <div>
    <h3 className="text-xs font-semibold uppercase tracking-wider mb-2"
      style={{ color: PALETTE.muted, fontFamily: "'Inter', sans-serif" }}>
      {title}
    </h3>
    {children}
  </div>
);

// ─── FLASHCARD ────────────────────────────────────────────────────────────────
const Flashcard = ({ allVocab, onChar }) => {
  const [order, setOrder] = useState(() => shuffle([...Array(TOTAL)].map((_, i) => i)));
  const [pos, setPos]     = useState(0);
  const [flipped, setFlipped] = useState(false);

  const vocab = allVocab[order[pos]];
  useEffect(() => { if (vocab) onChar(vocab.w); }, [vocab]);
  useEffect(() => { setFlipped(false); }, [pos]);

  useEffect(() => {
    const handler = (e) => {
      if (e.code === 'Space') { e.preventDefault(); setFlipped(f => !f); }
      if (e.code === 'ArrowRight') setPos(p => Math.min(TOTAL - 1, p + 1));
      if (e.code === 'ArrowLeft')  setPos(p => Math.max(0, p - 1));
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const shuffle_ = () => {
    setOrder(shuffle([...Array(TOTAL)].map((_, i) => i)));
    setPos(0); setFlipped(false);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full gap-8">
      {/* Counter + progress */}
      <div className="w-full max-w-sm flex flex-col gap-2">
        <div className="flex justify-between text-xs" style={{ color: PALETTE.muted, fontFamily: "'Inter', sans-serif" }}>
          <span>{pos + 1} / {TOTAL}</span>
          <span>{vocab?.p}</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: PALETTE.elevated }}>
          <div className="h-full rounded-full transition-all duration-300"
            style={{ width: `${((pos + 1) / TOTAL) * 100}%`, background: `linear-gradient(90deg, ${PALETTE.gold}, ${PALETTE.red})` }}/>
        </div>
      </div>

      {/* Card */}
      <div
        className="relative w-full max-w-sm cursor-pointer select-none"
        style={{ perspective: '1200px', height: 280 }}
        onClick={() => setFlipped(f => !f)}
      >
        <div
          className="absolute inset-0 rounded-3xl flex flex-col items-center justify-center gap-3 transition-transform"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
            background: flipped ? PALETTE.card : `linear-gradient(145deg, ${PALETTE.elevated}, ${PALETTE.bg})`,
            border: `1px solid ${flipped ? PALETTE.border : PALETTE.gold}50`,
            backfaceVisibility: 'hidden',
            boxShadow: `0 0 40px ${PALETTE.gold}18`,
          }}
        >
          {/* Front */}
          <span style={{ fontFamily: "'Noto Serif SC', serif", fontWeight: 700, fontSize: '6rem', color: PALETTE.paper, lineHeight: '1' }}>{vocab?.w}</span>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '1.1rem', color: PALETTE.gold }}>{vocab?.p}</span>
          <span style={{ fontSize: 11, color: PALETTE.muted, fontFamily: "'Inter', sans-serif", marginTop: 4 }}>
            Click hoặc nhấn Space để lật
          </span>
        </div>
        <div
          className="absolute inset-0 rounded-3xl flex flex-col items-center justify-center gap-3 transition-transform"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(0deg)' : 'rotateY(-180deg)',
            transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
            background: PALETTE.card,
            border: `1px solid ${PALETTE.border}`,
            backfaceVisibility: 'hidden',
          }}
        >
          <span style={{ fontFamily: "'Inter', sans-serif", fontSize: '1rem', color: PALETTE.paper, fontWeight: '500', textAlign: 'center', padding: '0 24px' }}>{vocab?.v}</span>
          <span style={{ fontFamily: "'Noto Serif SC', serif", fontSize: '0.9rem', color: PALETTE.muted, textAlign: 'center', padding: '0 24px', lineHeight: 1.6 }}>{vocab?.ex_zh}</span>
          <span style={{ fontSize: '0.8rem', color: PALETTE.muted, textAlign: 'center', padding: '0 24px', fontFamily: "'Inter', sans-serif" }}>{vocab?.ex_vi}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button onClick={() => setPos(p => Math.max(0, p - 1))} disabled={pos === 0}
          className="p-3 rounded-xl transition-all disabled:opacity-30 hover:scale-110"
          style={{ background: PALETTE.elevated, border: `1px solid ${PALETTE.border}` }}>
          <ChevronLeft size={20} color={PALETTE.paper}/>
        </button>
        <button onClick={shuffle_}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105"
          style={{ background: `${PALETTE.gold}20`, color: PALETTE.gold, border: `1px solid ${PALETTE.gold}50` }}>
          <Shuffle size={16}/> Xáo trộn
        </button>
        <button onClick={() => speak(vocab?.w)}
          className="p-3 rounded-xl transition-all hover:scale-110"
          style={{ background: PALETTE.elevated, border: `1px solid ${PALETTE.border}` }}>
          <Volume2 size={20} color={PALETTE.gold}/>
        </button>
        <button onClick={() => setPos(p => Math.min(TOTAL - 1, p + 1))} disabled={pos === TOTAL - 1}
          className="p-3 rounded-xl transition-all disabled:opacity-30 hover:scale-110"
          style={{ background: PALETTE.elevated, border: `1px solid ${PALETTE.border}` }}>
          <ChevronRight size={20} color={PALETTE.paper}/>
        </button>
      </div>
    </div>
  );
};

// ─── QUIZ ─────────────────────────────────────────────────────────────────────
const Quiz = ({ allVocab, onScore, onChar }) => {
  const TOTAL_Q = 10;
  const [questions, setQuestions] = useState(() => {
    const ids = shuffle([...Array(TOTAL)].map((_, i) => i)).slice(0, TOTAL_Q);
    return ids.map(id => {
      const correct = allVocab[id];
      const others  = shuffle(allVocab.filter((_, i) => i !== id).slice(0, 3));
      const opts    = shuffle([correct, ...others]);
      return { id, opts, answered: null, correct: false };
    });
  });
  const [done, setDone] = useState(false);

  const score = questions.filter(q => q.correct).length;

  const pick = (qi, chosen) => {
    setQuestions(qs => qs.map((q, i) => {
      if (i !== qi) return q;
      const correct = q.opts[0].id === allVocab[q.id].id;
      return { ...q, answered: chosen.id, correct: chosen.id === allVocab[q.id].id };
    }));
    if (questions.filter(q => q.answered !== null).length + 1 === TOTAL_Q) {
      setTimeout(() => setDone(true), 800);
    }
  };

  if (done) {
    const pct = (score / TOTAL_Q) * 100;
    const label = pct === 100 ? 'Xuất sắc!' : pct >= 70 ? 'Tốt lắm!' : pct >= 40 ? 'Cần luyện thêm' : 'Cố gắng hơn nhé!';
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6">
        <div className="rounded-3xl p-10 text-center flex flex-col items-center gap-4"
          style={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}` }}>
          <Trophy size={48} color={score >= 7 ? PALETTE.gold : PALETTE.muted}/>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '3rem', fontWeight: 700, color: score >= 7 ? PALETTE.jade : PALETTE.red }}>
              {score}/{TOTAL_Q}
            </div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '1.1rem', color: PALETTE.paper, marginTop: 4 }}>{label}</div>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden w-48" style={{ background: PALETTE.elevated }}>
            <div className="h-full rounded-full transition-all duration-700"
              style={{ width: `${pct}%`, background: score >= 7 ? PALETTE.jade : PALETTE.red }}/>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={() => {
            const ids = shuffle([...Array(TOTAL)].map((_, i) => i)).slice(0, TOTAL_Q);
            setQuestions(ids.map(id => {
              const correct = allVocab[id];
              const others  = shuffle(allVocab.filter((_, i) => i !== id).slice(0, 3));
              const opts    = shuffle([correct, ...others]);
              return { id, opts, answered: null, correct: false };
            }));
            setDone(false);
          }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium"
            style={{ background: `${PALETTE.gold}20`, color: PALETTE.gold, border: `1px solid ${PALETTE.gold}50` }}>
            <RotateCcw size={16}/> Làm lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg mx-auto h-full overflow-y-auto py-4"
      style={{ scrollbarWidth: 'thin', scrollbarColor: `${PALETTE.border} transparent` }}>
      {/* Progress */}
      <div className="flex justify-between text-xs" style={{ color: PALETTE.muted, fontFamily: "'Inter', sans-serif" }}>
        <span>Câu {questions.filter(q => q.answered !== null).length + 1} / {TOTAL_Q}</span>
        <span style={{ color: PALETTE.gold, fontFamily: "'JetBrains Mono', monospace" }}>{score} điểm</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: PALETTE.elevated }}>
        <div className="h-full rounded-full transition-all"
          style={{ width: `${(questions.filter(q => q.answered !== null).length / TOTAL_Q) * 100}%`, background: PALETTE.gold }}/>
      </div>

      {questions.map((q, qi) => {
        const vocab = allVocab[q.id];
        if (vocab && q.answered === null) onChar(vocab.w);
        const isAnswered = q.answered !== null;
        return (
          <div key={qi} className="rounded-2xl p-5 flex flex-col gap-4"
            style={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}` }}>
            <div>
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '0.9rem', color: PALETTE.paper, marginBottom: 4 }}>
                {vocab?.v}
              </div>
              <div style={{ fontFamily: "'Noto Serif SC', serif", fontSize: '0.85rem', color: PALETTE.muted }}>
                {vocab?.ex_zh}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {q.opts.map(opt => {
                const isPicked = q.answered === opt.id;
                const isCorrect = opt.id === allVocab[q.id].id;
                const borderColor = isPicked
                  ? (isCorrect ? PALETTE.jade : PALETTE.red)
                  : (isAnswered && isCorrect ? `${PALETTE.jade}60` : PALETTE.border);
                return (
                  <button key={opt.id} disabled={isAnswered}
                    onClick={() => !isAnswered && pick(qi, opt)}
                    className="px-4 py-3 rounded-xl text-sm text-left transition-all"
                    style={{
                      background: isPicked ? (isCorrect ? `${PALETTE.jade}15` : `${PALETTE.red}15`) : PALETTE.bg,
                      border: `1.5px solid ${borderColor}`,
                      color: PALETTE.paper,
                      fontFamily: "'Noto Serif SC', serif",
                      fontSize: '1.2rem',
                      fontWeight: 700,
                      cursor: isAnswered ? 'default' : 'pointer',
                    }}>
                    <div>{opt.w}</div>
                    {isAnswered && isPicked && (
                      <div className="flex items-center gap-1 mt-1">
                        {isCorrect ? <Check size={12} color={PALETTE.jade}/> : <X size={12} color={PALETTE.red}/>}
                        <span style={{ fontSize: 10, color: isCorrect ? PALETTE.jade : PALETTE.red, fontFamily: "'Inter', sans-serif" }}>
                          {isCorrect ? 'Đúng' : 'Sai'}
                        </span>
                      </div>
                    )}
                    {isAnswered && !isPicked && isCorrect && (
                      <div className="flex items-center gap-1 mt-1">
                        <Check size={12} color={PALETTE.jade}/>
                        <span style={{ fontSize: 10, color: PALETTE.jade, fontFamily: "'Inter', sans-serif" }}>Đáp án</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ─── BLOCK BLAST ──────────────────────────────────────────────────────────────
const BlockBlast = ({ allVocab, onScore, onChar }) => {
  const PAIR_COUNT = 8;
  const makeBlocks = () => {
    const ids  = shuffle([...Array(TOTAL)].map((_, i) => i)).slice(0, PAIR_COUNT);
    const pair = ids.flatMap(id => [
      { uid: `${id}-w`, vid: id, type: 'word', text: allVocab[id].w,  char: allVocab[id].w },
      { uid: `${id}-m`, vid: id, type: 'meaning', text: allVocab[id].v, char: allVocab[id].w },
    ]);
    return shuffle(pair).map((b, i) => ({ ...b, pos: i, gone: false }));
  };

  const [blocks, setBlocks]   = useState(makeBlocks);
  const [sel, setSel]          = useState(null);   // uid
  const [score, setScore]      = useState(0);
  const [flash, setFlash]      = useState(null);   // '+10' | '-5'
  const [flashKey, setFlashKey] = useState(0);
  const [done, setDone]         = useState(false);
  const [combo, setCombo]      = useState(0);

  const activeBlocks = blocks.filter(b => !b.gone);
  const allGone = activeBlocks.length === 0;

  const flashMsg = (msg) => {
    setFlash(msg);
    setFlashKey(k => k + 1);
    setTimeout(() => setFlash(null), 700);
  };

  const clickBlock = (b) => {
    if (b.gone || sel === b.uid) return;
    if (!sel) { setSel(b.uid); onChar(b.char); return; }
    const first = blocks.find(b2 => b2.uid === sel);
    if (!first) return;

    if (first.vid === b.vid && first.type !== b.type) {
      // Match!
      const newScore = score + 10 + combo * 2;
      setScore(newScore);
      setCombo(c => c + 1);
      onScore(newScore);
      flashMsg('+10');
      setBlocks(bs => bs.map(b2 => b2.uid === sel || b2.uid === b.uid ? { ...b2, gone: true } : b2));
      setSel(null);
      setTimeout(() => {
        const remaining = blocks.filter(b2 => !b2.gone && b2.uid !== sel && b2.uid !== b.uid);
        if (remaining.length === 0) setDone(true);
      }, 300);
    } else {
      // Miss
      const newScore = Math.max(0, score - 5);
      setScore(newScore);
      setCombo(0);
      onScore(newScore);
      flashMsg('-5');
      setSel(null);
    }
  };

  const reset = () => {
    setBlocks(makeBlocks());
    setSel(null); setScore(0); setCombo(0); setDone(false);
    setTimeout(() => onScore(0), 10);
  };

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-6">
        <div className="rounded-3xl p-10 text-center flex flex-col items-center gap-4"
          style={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}` }}>
          <Sparkles size={48} color={PALETTE.gold}/>
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: '1.5rem', fontWeight: '600', color: PALETTE.paper }}>
            Hoàn hảo!
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '2rem', fontWeight: 700, color: PALETTE.gold }}>
            +{score} điểm
          </div>
        </div>
        <button onClick={reset}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium"
          style={{ background: `${PALETTE.gold}20`, color: PALETTE.gold, border: `1px solid ${PALETTE.gold}50` }}>
          <RotateCcw size={16}/> Chơi lại
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full gap-6">
      {/* Score + combo */}
      <div className="flex items-center gap-4">
        <ScoreBadge score={score}/>
        {combo > 1 && (
          <span className="px-3 py-1 rounded-full text-xs font-medium"
            style={{ background: `${PALETTE.gold}20`, color: PALETTE.gold, border: `1px solid ${PALETTE.gold}50`, fontFamily: "'Inter', sans-serif" }}>
            Combo x{combo}
          </span>
        )}
      </div>

      {/* Grid */}
      <div className="relative">
        {flash && (
          <div key={flashKey} className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <span className="text-3xl font-bold" style={{
              color: flash === '+10' ? PALETTE.jade : PALETTE.red,
              fontFamily: "'JetBrains Mono', monospace",
              animation: 'floatUp 0.7s ease-out forwards',
            }}>
              {flash}
            </span>
          </div>
        )}
        <div className="grid grid-cols-4 gap-3">
          {blocks.map(b => !b.gone && (
            <button
              key={b.uid}
              onClick={() => clickBlock(b)}
              className="relative w-20 h-20 rounded-2xl flex flex-col items-center justify-center transition-all overflow-hidden"
              style={{
                background: sel === b.uid
                  ? `linear-gradient(135deg, ${PALETTE.gold}30, ${PALETTE.bg})`
                  : `linear-gradient(135deg, ${PALETTE.elevated}, ${PALETTE.card})`,
                border: `1.5px solid ${sel === b.uid ? PALETTE.gold : PALETTE.border}`,
                boxShadow: sel === b.uid ? `0 0 20px ${PALETTE.gold}40` : 'none',
                transform: 'scale(1)',
                cursor: 'pointer',
                perspective: 600,
              }}
            >
              <span style={{
                fontFamily: b.type === 'word' ? "'Noto Serif SC', serif" : "'Inter', sans-serif",
                fontWeight: b.type === 'word' ? 700 : 400,
                fontSize: b.type === 'word' ? '1.6rem' : '0.7rem',
                color: b.type === 'word' ? PALETTE.paper : PALETTE.muted,
                textAlign: 'center',
                padding: '0 4px',
                lineHeight: 1.3,
              }}>
                {b.text}
              </span>
              <Sparkles size={8} color={PALETTE.gold} className="absolute bottom-1 right-1 opacity-40"/>
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={reset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
          style={{ background: PALETTE.elevated, color: PALETTE.muted, border: `1px solid ${PALETTE.border}` }}>
          <RotateCcw size={14}/> Reset
        </button>
        <button onClick={() => { setBlocks(makeBlocks()); setSel(null); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
          style={{ background: `${PALETTE.gold}15`, color: PALETTE.gold, border: `1px solid ${PALETTE.gold}40` }}>
          <Shuffle size={14}/> Cặp mới
        </button>
      </div>
    </div>
  );
};

// ─── MOBILE NAV ───────────────────────────────────────────────────────────────
const MobileNav = ({ mode, setMode, score }) => {
  const navs = [
    { id: 'deep',  label: 'Học',    Icon: <BookOpen size={16}/> },
    { id: 'flash', label: 'Thẻ',     Icon: <Layers size={16}/> },
    { id: 'quiz',  label: 'Quiz',    Icon: <Brain size={16}/> },
    { id: 'blast', label: 'Chơi',    Icon: <Gamepad2 size={16}/> },
  ];
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around py-3 px-4"
      style={{ background: PALETTE.card, borderTop: `1px solid ${PALETTE.border}` }}>
      {navs.map(n => (
        <button key={n.id} onClick={() => setMode(n.id)} className="flex flex-col items-center gap-1">
          <div style={{ color: mode === n.id ? PALETTE.gold : PALETTE.muted }}>{n.Icon}</div>
          <span style={{ fontSize: 10, color: mode === n.id ? PALETTE.gold : PALETTE.muted, fontFamily: "'Inter', sans-serif" }}>
            {n.label}
          </span>
        </button>
      ))}
    </nav>
  );
};

// ─── MAIN APP ────────────────────────────────────────────────────────────────
export default function App() {
  const [mode, setMode]   = useState('deep');
  const [search, setSearch] = useState('');
  const [score, setScore]  = useState(0);
  const [char, setChar]   = useState(VOCAB[0]?.w || '五');

  const title = { deep: 'Học sâu', flash: 'Flashcard', quiz: 'Trắc nghiệm', blast: 'Block Blast' };

  const filteredCount = useMemo(() => {
    if (!search) return TOTAL;
    const q = search.toLowerCase();
    return VOCAB.filter(v => v.w.includes(q) || v.p.includes(q) || v.v.toLowerCase().includes(q)).length;
  }, [search]);

  const renderMode = () => {
    switch (mode) {
      case 'deep':  return <DeepDive allVocab={VOCAB} search={search} onScore={setScore} onChar={setChar}/>;
      case 'flash': return <Flashcard allVocab={VOCAB} onChar={setChar}/>;
      case 'quiz':  return <Quiz allVocab={VOCAB} onScore={setScore} onChar={setChar}/>;
      case 'blast': return <BlockBlast allVocab={VOCAB} onScore={setScore} onChar={setChar}/>;
      default: return null;
    }
  };

  return (
    <div
      className="min-h-screen flex font-sans"
      style={{ background: PALETTE.bg, color: PALETTE.paper, fontFamily: "'Inter', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

        * { box-sizing: border-box; }
        body { margin: 0; background: ${PALETTE.bg}; }

        @keyframes floatUp {
          0%   { opacity: 1; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-48px) scale(1.3); }
        }

        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20%     { transform: translateX(-8px); }
          40%     { transform: translateX(8px); }
          60%     { transform: translateX(-8px); }
          80%     { transform: translateX(8px); }
        }

        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${PALETTE.border}; border-radius: 9999px; }

        button:hover:not(:disabled) { filter: brightness(1.1); }
        button:active:not(:disabled) { transform: scale(0.97); }
      `}</style>

      {/* Watermark */}
      <Watermark char={char}/>

      {/* Sidebar */}
      <Sidebar mode={mode} setMode={setMode} search={search} setSearch={setSearch} score={score} filteredCount={filteredCount}/>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top bar */}
        <header className="flex items-center justify-between px-4 py-3 lg:px-6 lg:py-4 shrink-0"
          style={{ borderBottom: `1px solid ${PALETTE.border}`, background: `${PALETTE.bg}cc` }}>
          <div className="flex items-center gap-3">
            <Home size={16} color={PALETTE.muted}/>
            <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: '1rem', color: PALETTE.paper }}>
              {title[mode]}
            </span>
            <span style={{ fontSize: 11, color: PALETTE.muted, fontFamily: "'JetBrains Mono', monospace" }}>
              HSK 5 · 60 từ
            </span>
          </div>
          <ScoreBadge score={score}/>
        </header>

        {/* Content */}
        <main className="flex-1 min-w-0 px-4 py-4 lg:px-6 lg:py-6 relative z-10 overflow-hidden pb-20 lg:pb-6">
          {renderMode()}
        </main>
      </div>

      {/* Mobile nav */}
      <MobileNav mode={mode} setMode={setMode} score={score}/>
    </div>
  );
}
