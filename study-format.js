/* Site-wide exam-sheet bullet line-splitting, relaxed reading layout, eye-care font zoom & textbook-grade math renderer */
(function (global) {
  const esc = s => String(s ?? '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

  const SCALE_KEY = 'study_font_scale_v1';
  const MIN_SCALE = 0.95, MAX_SCALE = 1.65, DEFAULT_SCALE = 1.08;

  function loadScale() {
    try {
      const v = parseFloat(localStorage.getItem(SCALE_KEY));
      if (!Number.isNaN(v) && v >= MIN_SCALE && v <= MAX_SCALE) return Math.round(v * 100) / 100;
    } catch {}
    return DEFAULT_SCALE;
  }

  function applyScale(val) {
    const clamped = Math.round(Math.min(MAX_SCALE, Math.max(MIN_SCALE, val)) * 100) / 100;
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--sf-scale', String(clamped));
      const lbl = document.getElementById('sf-zoom-pct');
      if (lbl) lbl.textContent = Math.round(clamped * 100) + '%';
      const eyeBtn = document.getElementById('sf-zoom-eye');
      if (eyeBtn) eyeBtn.classList.toggle('on', clamped >= 1.28);
    }
    try { localStorage.setItem(SCALE_KEY, String(clamped)); } catch {}
    return clamped;
  }

  // Inject shared relaxed CSS, KaTeX & floating font-zoom toolbar once in browser
  function injectAssets() {
    if (typeof document === 'undefined') return;
    const initScale = loadScale();
    document.documentElement.style.setProperty('--sf-scale', String(initScale));

    if (!document.getElementById('study-format-css')) {
      const style = document.createElement('style');
      style.id = 'study-format-css';
      style.textContent = `
:root{--sf-scale:${initScale}}
html{font-size:calc(16px * var(--sf-scale))!important}
body{font-size:1rem!important;line-height:1.9!important}

/* Generous, breathable exam-sheet formatting */
.sf-block{display:flex;flex-direction:column;gap:11px;margin:8px 0}
.sf-line{margin:0;font-size:1rem!important;line-height:1.92!important;overflow-wrap:anywhere;letter-spacing:.01em}
.sf-line.sf-point{padding:2px 0 2px 2px}
.sf-num{display:inline-block;font-weight:700;color:#0e5f53;margin-right:6px}
.sf-eq{background:#f4f8fc;border:1px solid #d5e3f1;border-left:4px solid #2b679e;border-radius:10px;padding:10px 14px;margin:5px 0;overflow-x:auto;-webkit-overflow-scrolling:touch;font-variant-numeric:tabular-nums;line-height:1.95!important}
.sf-key{background:#fff3b8;color:#172e2c;padding:1px 5px;border-radius:4px;font-weight:600}

/* Relaxed spacing & scaled reading sizes across all study pages */
.banner,.topic-banner{padding:18px 20px!important;line-height:1.9!important}
.banner h2,.case-head h2{font-size:1.25rem!important;line-height:1.45!important;margin-bottom:8px!important}
.banner p,.banner-sec{margin:10px 0 0!important;font-size:1rem!important;line-height:1.9!important}
.case-card{padding:22px 24px!important;margin:20px 0!important}
.why-box,.clues-box,.trap-box,.variant-box{padding:14px 18px!important;margin:14px 0!important;font-size:1rem!important;line-height:1.9!important}
.clues-box ul,.trap-box ul,.pattern-card ul{margin:10px 0 0!important;padding-left:20px!important}
.clues-box li,.trap-box li,.pattern-card li{margin:10px 0!important;font-size:1rem!important;line-height:1.9!important}
details.q-item{padding:13px 16px!important;margin:13px 0!important}
details.q-item summary{font-size:1.05rem!important;line-height:1.55!important}
.q-body{margin-top:12px!important;padding-top:12px!important;font-size:1rem!important}
.q-row{margin:14px 0!important}
.q-label{font-size:.86rem!important;padding:3px 10px!important;margin-bottom:8px!important}
.calc-wrap{padding:14px 16px!important;margin:14px 0 10px!important}
.calc-step{padding:12px 15px!important;margin:10px 0!important}
.calc-step-title{font-size:.96rem!important;margin-bottom:8px!important}
.calc-math{font-size:1.08rem!important;padding:10px 12px!important;line-height:1.9!important}
.calc-note{margin-top:8px!important;font-size:.94rem!important;line-height:1.85!important}
.calc-verdict{margin-top:11px!important;padding:10px 14px!important;font-size:.98rem!important;line-height:1.7!important}
.xf-lesson,.note-body,.card p,.step p,.item p,.notice{font-size:1rem!important;line-height:1.9!important}
.xf-lesson p,.note-body p,.note-body li{margin:10px 0!important;line-height:1.9!important}
.opt-res{font-size:.98rem!important;line-height:1.75!important}
.chip{font-size:.86rem!important;padding:4px 10px!important}

/* True horizontal fractions & radicals */
.m-frac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 4px;line-height:1.25;font-size:.94em}
.m-num{border-bottom:1.5px solid currentColor;padding:0 5px 2px}
.m-den{padding:2px 5px 0}
.m-sqrt{display:inline-flex;align-items:baseline;margin:0 2px}
.m-rad{font-size:1.12em;line-height:1;font-weight:600}
.m-radbody{border-top:1.5px solid currentColor;padding:1px 4px 0}
.m-op{margin:0 3px;font-weight:600;color:#1b4f78}
.katex-display{margin:6px 0!important;overflow-x:auto;overflow-y:hidden;padding:3px 0}

/* Floating Eye-Care Font Zoom Bar (fixed in px so it never blows up) */
#sf-zoom-bar{
  position:fixed;right:14px;bottom:14px;z-index:9999;
  display:flex;align-items:center;gap:5px;
  background:rgba(255,255,255,.95);backdrop-filter:blur(8px);
  border:1.5px solid #b5cfc5;border-radius:999px;
  padding:5px 9px;box-shadow:0 6px 20px rgba(15,56,48,.16);
  font:600 13px/1 system-ui,"Microsoft YaHei",sans-serif!important;
  color:#13473d;user-select:none
}
#sf-zoom-bar button{
  margin:0;padding:6px 9px;min-width:32px;min-height:30px;
  border:1px solid #c3d9d0;border-radius:999px;background:#fff;
  color:#13473d;font:700 13px/1 system-ui,"Microsoft YaHei",sans-serif!important;
  cursor:pointer;transition:.12s;display:inline-flex;align-items:center;justify-content:center
}
#sf-zoom-bar button:hover{background:#e7f5ef;border-color:#1c7460}
#sf-zoom-bar button.on{background:#156957;color:#fff;border-color:#156957}
#sf-zoom-pct{min-width:42px;text-align:center;font-variant-numeric:tabular-nums;cursor:pointer;padding:4px 2px}
#sf-zoom-pct:hover{color:#1b7a64;text-decoration:underline}
@media(max-width:560px){
  .sf-eq{padding:8px 10px}
  .case-card{padding:16px 14px!important}
  .banner,.topic-banner{padding:14px 14px!important}
  #sf-zoom-bar{right:8px;bottom:8px;padding:4px 7px;gap:4px}
  #sf-zoom-bar button{padding:5px 7px;font-size:12px!important}
}
@media print{#sf-zoom-bar{display:none!important}}
`;
      document.head.appendChild(style);
    }

    if (!document.querySelector('script[src*="katex-0.16.27"],script[data-local-math]') && !document.querySelector('link[href*="katex"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css';
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    }
    if (!document.querySelector('script[src*="katex"]') && !global.katex) {
      const sc = document.createElement('script');
      sc.defer = true;
      sc.src = 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js';
      sc.crossOrigin = 'anonymous';
      sc.onload = () => {
        if (typeof global.StudyFormat?._onKatex === 'function') global.StudyFormat._onKatex();
      };
      document.head.appendChild(sc);
    }

    // Mount floating font-size toolbar once DOM body is ready
    const mountZoomBar = () => {
      if (!document.body || document.getElementById('sf-zoom-bar')) return;
      const bar = document.createElement('div');
      bar.id = 'sf-zoom-bar';
      bar.setAttribute('aria-label', '字体大小调节');
      bar.innerHTML =
        '<button type="button" id="sf-zoom-dec" title="缩小字号">A−</button>' +
        '<span id="sf-zoom-pct" title="点击恢复标准字号">' + Math.round(loadScale() * 100) + '%</span>' +
        '<button type="button" id="sf-zoom-inc" title="放大字号">A+</button>' +
        '<button type="button" id="sf-zoom-eye" title="一键切换护眼大字（130%）">👁 护眼大字</button>';
      document.body.appendChild(bar);
      applyScale(loadScale());
      document.getElementById('sf-zoom-dec').onclick = () => applyScale(loadScale() - 0.1);
      document.getElementById('sf-zoom-inc').onclick = () => applyScale(loadScale() + 0.1);
      document.getElementById('sf-zoom-pct').onclick = () => applyScale(DEFAULT_SCALE);
      document.getElementById('sf-zoom-eye').onclick = () => {
        const cur = loadScale();
        applyScale(cur >= 1.28 ? DEFAULT_SCALE : 1.32);
      };
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountZoomBar, { once: true });
    else mountZoomBar();
  }

  // 1. Exam-sheet style line splitting (outside brackets/cloze, one point per line)
  function splitLines(rawText, opts = {}) {
    const src = String(rawText ?? '');
    if (!src) return '';
    const splitEq = opts.splitEquations !== false;
    let out = '', depth = 0, lineHasText = false, lineHasEq = false;

    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (ch === '\n' || ch === '\r') {
        out += ch; depth = 0; lineHasText = false; lineHasEq = false; continue;
      }
      if (depth === 0) {
        // Circled numbers ①..⑳ start a fresh line
        if (ch >= '\u2460' && ch <= '\u2473' && lineHasText) {
          out = out.replace(/[ \t\u3000]+$/, '') + '\n';
          lineHasText = false; lineHasEq = false;
        }
        // (1) / （1） after punctuation starts a fresh line
        else if ((ch === '(' || ch === '（') && /^\d{1,2}[)）]/.test(src.slice(i + 1, i + 5)) && lineHasText) {
          const prev = out.replace(/[ \t\u3000]+$/, '').slice(-1);
          if ('：:。；;！!，,'.includes(prev)) {
            out = out.replace(/[ \t\u3000]+$/, '') + '\n';
            lineHasText = false; lineHasEq = false;
          }
        }
        // "1. " / "2. " or "1、" / "2、" or "a) " after sentence end starts a fresh line
        else if (/\d/.test(ch) && /^\d{1,2}[.、]/.test(src.slice(i, i + 4)) && lineHasText) {
          const prev = out.replace(/[ \t\u3000]+$/, '').slice(-1);
          if ('：:。；;！!'.includes(prev)) {
            out = out.replace(/[ \t\u3000]+$/, '') + '\n';
            lineHasText = false; lineHasEq = false;
          }
        }
        else if (/[a-f]/.test(ch) && /^[a-f]\)/.test(src.slice(i, i + 3)) && lineHasText) {
          const prev = out.replace(/[ \t\u3000]+$/, '').slice(-1);
          if ('：:。；;！!，,'.includes(prev)) {
            out = out.replace(/[ \t\u3000]+$/, '') + '\n';
            lineHasText = false; lineHasEq = false;
          }
        }
      }

      if ('(（【['.includes(ch)) depth++;
      else if (')）】]'.includes(ch) && depth > 0) depth--;

      out += ch;
      if (ch === '=' || ch === '＝') lineHasEq = true;
      if (!' \t\u3000•·-'.includes(ch)) lineHasText = true;

      if (depth === 0) {
        // Always break after outside semicolon
        if (ch === '；' || ch === ';') {
          let j = i + 1;
          while (j < src.length && ' \t\u3000'.includes(src[j])) j++;
          if (j < src.length && src[j] !== '\n' && src[j] !== '\r' && !')）】]”’」』'.includes(src[j])) {
            out += '\n'; lineHasText = false; lineHasEq = false; i = j - 1;
          }
        }
        // Break after '。' when current/next sentence has an equation OR starts a new labelled summary/year clause
        else if (ch === '。') {
          let j = i + 1;
          while (j < src.length && ' \t\u3000'.includes(src[j])) j++;
          if (j < src.length && src[j] !== '\n' && src[j] !== '\r' && !')）】]”’」』'.includes(src[j])) {
            const nextEnd = src.indexOf('。', j);
            const nextSeg = src.slice(j, nextEnd > 0 ? Math.min(nextEnd, j + 90) : j + 90);
            const isNewSection = /^(?:铁律|核心趋势|趋势|固定骨架|注意|注|结论|口诀|重点|但|另外|其余|20\d{2})\s*[：:年\s]/.test(nextSeg);
            if (isNewSection || (splitEq && (lineHasEq || /[＝=÷×]/.test(nextSeg)))) {
              out += '\n'; lineHasText = false; lineHasEq = false; i = j - 1;
            }
          }
        }
      }
    }
    return out;
  }

  // 2. LaTeX group reader + offline visual fallback (true horizontal fractions & radicals)
  function readGroup(s, i) {
    if (s[i] !== '{') {
      if (s[i] === '\\') {
        const m = s.slice(i).match(/^\\[a-zA-Z]+/);
        if (m) return [m[0], i + m[0].length];
      }
      return [s[i] || '', i + 1];
    }
    let d = 0, j = i;
    while (j < s.length) {
      if (s[j] === '{') d++;
      else if (s[j] === '}') { d--; if (d === 0) return [s.slice(i + 1, j), j + 1]; }
      j++;
    }
    return [s.slice(i + 1), s.length];
  }

  function fallbackMath(tex) {
    const sym = {
      times: '×', cdot: '·', div: '÷', pm: '±', le: '≤', ge: '≥', approx: '≈',
      ne: '≠', in: '∈', notin: '∉', sim: '~', quad: '　', qquad: '　　',
      alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', eta: 'η', theta: 'θ',
      sigma: 'σ', pi: 'π', mu: 'μ', sin: 'sin', cos: 'cos', tan: 'tan',
      circ: '°', left: '', right: '', '%': '%', ',': ' ', ';': ' ', ' ': ' ',
      implies: '⇒', to: '→', lceil: '⌈', rceil: '⌉'
    };
    const conv = s => {
      let out = '', i = 0;
      while (i < s.length) {
        if (s.startsWith('\\frac', i)) {
          const [a, n1] = readGroup(s, i + 5), [b, n2] = readGroup(s, n1);
          out += `<span class="m-frac"><span class="m-num">${conv(a)}</span><span class="m-den">${conv(b)}</span></span>`;
          i = n2; continue;
        }
        if (s.startsWith('\\sqrt', i)) {
          const [a, n1] = readGroup(s, i + 5);
          out += `<span class="m-sqrt"><span class="m-rad">√</span><span class="m-radbody">${conv(a)}</span></span>`;
          i = n1; continue;
        }
        if (s.startsWith('\\text', i)) {
          const [a, n1] = readGroup(s, i + 5);
          out += `<span>${esc(a)}</span>`; i = n1; continue;
        }
        if (s.startsWith('\\bar', i)) {
          const [a, n1] = readGroup(s, i + 4);
          out += `<span style="text-decoration:overline">${conv(a)}</span>`; i = n1; continue;
        }
        if (s.startsWith('\\underbrace', i)) {
          const [a, n1] = readGroup(s, i + 11);
          let label = '', n2 = n1;
          if (s[n1] === '_') { const g = readGroup(s, n1 + 1); label = g[0]; n2 = g[1]; }
          out += `(${conv(a)})` + (label ? `<sub>[${conv(label)}]</sub>` : '');
          i = n2; continue;
        }
        if (s.startsWith('\\xrightarrow', i)) {
          const [a, n1] = readGroup(s, i + 12);
          out += ` →<sup>${conv(a)}</sup> `; i = n1; continue;
        }
        if (s[i] === '^' || s[i] === '_') {
          const tag = s[i] === '^' ? 'sup' : 'sub';
          const [a, n1] = readGroup(s, i + 1);
          out += `<${tag}>${conv(a)}</${tag}>`; i = n1; continue;
        }
        if (s[i] === '\\') {
          const m = s.slice(i).match(/^\\([a-zA-Z]+|[%,; ]|\{|\})/);
          if (m) {
            out += (m[1] in sym) ? sym[m[1]] : esc(m[1]);
            i += m[0].length; continue;
          }
        }
        out += esc(s[i]); i++;
      }
      return out;
    };
    return conv(String(tex || ''));
  }

  function renderTex(tex, displayMode = true) {
    if (global.katex) {
      try { return global.katex.renderToString(tex, { displayMode, throwOnError: false }); } catch {}
    }
    return fallbackMath(tex);
  }

  // 3. Upgrade inline plain-text engineering formulas to true fractions, radicals, and superscripts
  function upgradeMathInText(safeText) {
    let s = safeText;
    const tokens = [];
    const hold = html => { tokens.push(html); return `\uE000${tokens.length - 1}\uE001`; };
    s = s.replace(/<[^>]+>/g, m => hold(m));

    s = s.replace(/√\(([^()]+(?:\([^()]*\)[^()]*)*)\)/g, (_, inner) =>
      hold(`<span class="m-sqrt"><span class="m-rad">√</span><span class="m-radbody">${upgradeMathInText(inner)}</span></span>`)
    );
    s = s.replace(/([A-Za-z0-9)\]])\^(-?\d+(?:\.\d+)?|[a-zA-Z])/g, (_, base, exp) =>
      `${base}<sup>${exp}</sup>`
    );
    s = s.replace(/(\[σ\]|[A-Za-z])_([A-Za-z0-9\u4e00-\u9fa5]{1,4})/g, (_, base, sub) =>
      `${base}<sub>${sub}</sub>`
    );

    const operand = '(?:\\([^()]+\\)|\\[[^\\[\\]]+\\]|\uE000\\d+\uE001|[0-9]+(?:\\.[0-9]+)?(?:[%‰])?(?:[×·][0-9]+(?:\\.[0-9]+)?(?:[%‰])?)*|[A-Za-z\\u0391-\\u03C9]+(?:<sub>[^<]+<\\/sub>|<sup>[^<]+<\\/sup>)?)';
    const reDiv = new RegExp(`(${operand})\\s*÷\\s*(${operand})`, 'g');
    let prev;
    for (let pass = 0; pass < 3; pass++) {
      prev = s;
      s = s.replace(reDiv, (_, num, den) => {
        const clean = x => x.startsWith('(') && x.endsWith(')') && !x.slice(1, -1).includes('(') ? x.slice(1, -1) : x;
        return hold(`<span class="m-frac"><span class="m-num">${clean(num)}</span><span class="m-den">${clean(den)}</span></span>`);
      });
      if (s === prev) break;
    }

    s = s.replace(/(\[σ\](?:<sub>[^<]+<\/sub>|[0-9Tt]))\s*\/\s*(\[σ\](?:<sub>[^<]+<\/sub>|[0-9Tt]))/g, (_, a, b) =>
      hold(`<span class="m-frac"><span class="m-num">${a}</span><span class="m-den">${b}</span></span>`)
    );
    const reSlashParen = /((?:\([^()]+\)|[0-9.]+[²³]?[%‰]?(?:\s*[×·]\s*[0-9.]+[²³]?[%‰]?)+|[0-9.]+[²³]|\uE000\d+\uE001))\s*\/\s*((?:\([^()]+\)|[0-9.]+[²³]?[%‰]?(?:\s*[×·]\s*[0-9.]+[²³]?[%‰]?)*|\uE000\d+\uE001))(?![a-zA-Z·㎡²³\u4e00-\u9fa5])/g;
    s = s.replace(reSlashParen, (full, a, b) => {
      const isPlainInt = x => /^\d+$/.test(x);
      if (isPlainInt(a) && isPlainInt(b)) return full;
      const clean = x => x.startsWith('(') && x.endsWith(')') && !x.slice(1, -1).includes('(') ? x.slice(1, -1) : x;
      return hold(`<span class="m-frac"><span class="m-num">${clean(a)}</span><span class="m-den">${clean(b)}</span></span>`);
    });
    s = s.replace(/(?<![0-9A-Za-z./-])(-?\d+(?:\.\d+)?[°%]?)\s*\/\s*(\d+(?:\.\d+)?[°%]?)(?=\s*[＝=≈])/g, (_, a, b) =>
      hold(`<span class="m-frac"><span class="m-num">${a}</span><span class="m-den">${b}</span></span>`)
    );

    for (let pass = 0; pass < 4; pass++) {
      const next = s.replace(/\uE000(\d+)\uE001/g, (_, idx) => tokens[Number(idx)]);
      if (next === s) break;
      s = next;
    }

    return s.replace(/(<[^>]+>)|([＝≈])/g, (m, tag, op) => tag ? tag : `<span class="m-op">${op}</span>`);
  }

  function isEquationLine(plainLine) {
    const t = plainLine.trim();
    if (!t || t.length > 160) return false;
    return /[＝=≈]/.test(t) && /[×÷+\-＋−^√]|\d\/\d/.test(t) && /\d/.test(t);
  }

  // 4. Full exam-sheet HTML block renderer
  function renderExamHtml(rawText, opts = {}) {
    const highlightCloze = opts.highlightCloze !== false;
    const split = opts.split !== false ? splitLines(rawText, opts) : String(rawText ?? '');
    const lines = split.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    if (!lines.length) return '';

    const htmlLines = lines.map(line => {
      let safe = esc(line);
      if (highlightCloze) {
        safe = safe.replace(/【([^【】]+)】/g, '<mark class="sf-key">$1</mark>');
      }
      safe = upgradeMathInText(safe);
      safe = safe.replace(/^([\u2460-\u2473]|[(（]\d{1,2}[)）]|[•·])\s*/, '<span class="sf-num">$1</span>');
      const eqCls = (opts.boxEquations !== false && isEquationLine(line)) ? ' sf-eq' : '';
      return `<div class="sf-line sf-point${eqCls}">${safe}</div>`;
    });
    return `<div class="sf-block">${htmlLines.join('')}</div>`;
  }

  injectAssets();
  global.StudyFormat = {
    splitLines,
    renderTex,
    fallbackMath,
    upgradeMathInText,
    renderExamHtml,
    isEquationLine,
    applyScale,
    loadScale
  };
})(typeof window !== 'undefined' ? window : globalThis);
