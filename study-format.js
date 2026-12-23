/* Site-wide exam-sheet bullet line-splitting & textbook-grade math formula formatter */
(function (global) {
  const esc = s => String(s ?? '')
    .replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

  // Inject shared CSS & KaTeX once in browser
  function injectAssets() {
    if (typeof document === 'undefined') return;
    if (!document.getElementById('study-format-css')) {
      const style = document.createElement('style');
      style.id = 'study-format-css';
      style.textContent = `
.sf-block{display:flex;flex-direction:column;gap:6px;margin:4px 0}
.sf-line{margin:0;line-height:1.78;overflow-wrap:anywhere}
.sf-line.sf-point{padding-left:2px}
.sf-num{display:inline-block;font-weight:700;color:#0e5f53;margin-right:4px}
.sf-eq{background:#f4f8fc;border:1px solid #d5e3f1;border-left:3.5px solid #2b679e;border-radius:8px;padding:7px 11px;margin:2px 0;overflow-x:auto;-webkit-overflow-scrolling:touch;font-variant-numeric:tabular-nums;line-height:1.85}
.sf-key{background:#fff3b8;color:#172e2c;padding:0 4px;border-radius:4px;font-weight:600}
.m-frac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;margin:0 3px;line-height:1.2;font-size:.94em}
.m-num{border-bottom:1.4px solid currentColor;padding:0 4px 2px}
.m-den{padding:2px 4px 0}
.m-sqrt{display:inline-flex;align-items:baseline;margin:0 2px}
.m-rad{font-size:1.12em;line-height:1;font-weight:600}
.m-radbody{border-top:1.4px solid currentColor;padding:1px 4px 0}
.m-op{margin:0 2px;font-weight:600;color:#1b4f78}
.katex-display{margin:4px 0!important;overflow-x:auto;overflow-y:hidden;padding:2px 0}
@media(max-width:560px){.sf-eq{padding:6px 9px;font-size:14.5px}}
`;
      document.head.appendChild(style);
    }
    if (!document.querySelector('link[href*="katex"]')) {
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
        // "1. " / "2. " or "1、" / "2、" after sentence end starts a fresh line
        else if (/\d/.test(ch) && /^\d{1,2}[.、]/.test(src.slice(i, i + 4)) && lineHasText) {
          const prev = out.replace(/[ \t\u3000]+$/, '').slice(-1);
          if ('：:。；;！!'.includes(prev)) {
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
        // For multi-step calculation paragraphs, break after '。' when current or next sentence has an equation
        else if (splitEq && ch === '。') {
          let j = i + 1;
          while (j < src.length && ' \t\u3000'.includes(src[j])) j++;
          if (j < src.length && src[j] !== '\n' && src[j] !== '\r' && !')）】]”’」』'.includes(src[j])) {
            const nextEnd = src.indexOf('。', j);
            const nextSeg = src.slice(j, nextEnd > 0 ? Math.min(nextEnd, j + 90) : j + 90);
            if (lineHasEq || /[＝=÷×]/.test(nextSeg)) {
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
      circ: '°', left: '', right: '', '%': '%', ',': ' ', ';': ' ', ' ': ' '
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
  // Operates ONLY on already-HTML-escaped text segments (never inside HTML tags!)
  function upgradeMathInText(safeText) {
    let s = safeText;

    // Protect HTML tags & entities while transforming plain math
    const tokens = [];
    const hold = html => { tokens.push(html); return `\uE000${tokens.length - 1}\uE001`; };
    s = s.replace(/<[^>]+>/g, m => hold(m));

    // (a) Square roots: √(...) -> true radical bar
    s = s.replace(/√\(([^()]+(?:\([^()]*\)[^()]*)*)\)/g, (_, inner) =>
      hold(`<span class="m-sqrt"><span class="m-rad">√</span><span class="m-radbody">${upgradeMathInText(inner)}</span></span>`)
    );

    // (b) Explicit exponents: 940^0.65, 1.05^-4, 10^-6, (1+i)^n
    s = s.replace(/([A-Za-z0-9)\]])\^(-?\d+(?:\.\d+)?|[a-zA-Z])/g, (_, base, exp) =>
      `${base}<sup>${exp}</sup>`
    );

    // (c) Explicit engineering subscripts: [σ]_T, [σ]_t, P_T, L_水平, Q_m
    s = s.replace(/(\[σ\]|[A-Za-z])_([A-Za-z0-9\u4e00-\u9fa5]{1,4})/g, (_, base, sub) =>
      `${base}<sub>${sub}</sub>`
    );

    // (d) True horizontal fractions for explicit '÷' expressions (safe: ÷ is ALWAYS mathematical!)
    // Matches balanced (...) or numeric/percent/symbol/placeholder operands around ÷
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

    // (e) True horizontal fractions for clear mathematical '/' (strictly guarded against GB/T, 21/35kV, m³/h, dates, A/B)
    // Case e1: [σ]1 / [σ]2 or [σ]T / [σ]t
    s = s.replace(/(\[σ\](?:<sub>[^<]+<\/sub>|[0-9Tt]))\s*\/\s*(\[σ\](?:<sub>[^<]+<\/sub>|[0-9Tt]))/g, (_, a, b) =>
      hold(`<span class="m-frac"><span class="m-num">${a}</span><span class="m-den">${b}</span></span>`)
    );
    // Case e2: (expr) / (expr) or num×num / (expr) or (expr) / num (must have math ops or parens on at least one side, and not followed by unit)
    const reSlashParen = /((?:\([^()]+\)|[0-9.]+[²³]?[%‰]?(?:\s*[×·]\s*[0-9.]+[²³]?[%‰]?)+|[0-9.]+[²³]|\uE000\d+\uE001))\s*\/\s*((?:\([^()]+\)|[0-9.]+[²³]?[%‰]?(?:\s*[×·]\s*[0-9.]+[²³]?[%‰]?)*|\uE000\d+\uE001))(?![a-zA-Z·㎡²³\u4e00-\u9fa5])/g;
    s = s.replace(reSlashParen, (full, a, b) => {
      // Skip if looks like voltage/date/ratio without math context (e.g. both plain integers)
      const isPlainInt = x => /^\d+$/.test(x);
      if (isPlainInt(a) && isPlainInt(b)) return full;
      const clean = x => x.startsWith('(') && x.endsWith(')') && !x.slice(1, -1).includes('(') ? x.slice(1, -1) : x;
      return hold(`<span class="m-frac"><span class="m-num">${clean(a)}</span><span class="m-den">${clean(b)}</span></span>`);
    });
    // Case e3: simple numeric fraction immediately followed by '=' or '＝' or '≈' (e.g. 650/16.4=39.63, 320/4000=+8%, 14.4/9.6=1.50, 360°/5=72°)
    s = s.replace(/(?<![0-9A-Za-z./-])(-?\d+(?:\.\d+)?[°%]?)\s*\/\s*(\d+(?:\.\d+)?[°%]?)(?=\s*[＝=≈])/g, (_, a, b) =>
      hold(`<span class="m-frac"><span class="m-num">${a}</span><span class="m-den">${b}</span></span>`)
    );

    // Restore held HTML tokens (recursively in case of nested holds)
    for (let pass = 0; pass < 4; pass++) {
      const next = s.replace(/\uE000(\d+)\uE001/g, (_, idx) => tokens[Number(idx)]);
      if (next === s) break;
      s = next;
    }

    // Light spacing around = / ＝ / ≈ inside equations (outside tags)
    return s.replace(/(<[^>]+>)|([＝≈])/g, (m, tag, op) => tag ? tag : `<span class="m-op">${op}</span>`);
  }

  // Detect whether a line is a calculation step deserving a visual formula strip
  function isEquationLine(plainLine) {
    const t = plainLine.trim();
    if (!t || t.length > 160) return false;
    return /[＝=≈]/.test(t) && /[×÷+\-＋−^√]|\d\/\d/.test(t) && /\d/.test(t);
  }

  // 4. Full exam-sheet HTML block renderer (for standalone review/deconstruct/fusion/case pages)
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
      // Highlight leading point markers ①..⑳ or (1) or •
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
    isEquationLine
  };
})(typeof window !== 'undefined' ? window : globalThis);
