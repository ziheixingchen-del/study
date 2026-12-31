(() => {
  const steps = [
    ['新版考试大纲','对照上一版，标出新增、删减及要求变化的考点。'],
    ['规范修订','核对考试采用的版本、实施日期和条文原页。'],
    ['废止条文','找出替代依据，标记受影响的知识卡与旧题。'],
    ['新旧计算口径','用同一道题分别复算，列明参数、公式和结果差异。'],
    ['新增真题','逐题独立复算，关联考点、条文和易错选项。']
  ];
  const key = 'geo-pro-review-2027:';
  class GeoPlan extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this.attachShadow({mode:'open'});
      const basic = this.dataset.place === 'basic';
      root.innerHTML = `<style>
        :host{display:block;margin:0 0 14px;min-width:0;color:#163939;font:14px/1.6 system-ui,"Microsoft Yahei",sans-serif}
        .bar{border:1px solid #cfe2dc;border-radius:12px;background:#f4faf7;padding:10px 14px;display:flex;align-items:flex-start;gap:8px 18px;flex-wrap:wrap}
        a{color:#075848;font-weight:700;text-decoration:none;line-height:26px}
        a:hover{text-decoration:underline}details{flex:1 1 295px}
        summary{cursor:pointer;color:#375952;line-height:26px;font-weight:600}
        time{font-variant-numeric:tabular-nums;color:#8b4f14}
        p{margin:8px 0}label{display:flex;align-items:baseline;gap:7px;padding:6px 0}
        input{accent-color:#116858;flex-shrink:0}input:checked+span{color:#55746e;text-decoration:line-through}
        small{color:#526e68;font-size:12px}
        @media(max-width:530px){.bar{gap:2px;padding:8px 12px}summary{font-size:13px}}
      </style><div class="bar">
        <a href="${basic?'geo-five.html':'geo-basic.html'}">${basic?'岩土专业 · 五年真题':'岩土基础 · 考点卡'} ↗</a>
        <details><summary><time datetime="2027-12-31">2027 年 12 月 31 日</time> · 基础出分后复核岩土专业</summary>
        <p>先查岩土基础成绩。若当天还没出分，就等成绩公布后，再基于现有岩土专业教材卡、规范卡和真题拆解上集中更新。</p>
        ${steps.map(([title,detail],n)=>`<label><input type="checkbox" data-k="${n}"><span><b>${title}</b>　${detail}</span></label>`).join('')}
        <small></small></details></div>`;
      const boxes = [...root.querySelectorAll('input')], panel = root.querySelector('details');
      let stored = true;
      const update = () => {
        const n = boxes.filter(b=>b.checked).length;
        root.querySelector('small').textContent = '已核对 '+n+' / 5 项 · '+(stored?'进度仅保存在本机浏览器':'浏览器未保存进度');
      };
      const sync = () => {
        try { boxes.forEach(b=>b.checked = localStorage.getItem(key+b.dataset.k)==='1'); }
        catch {stored=false}
        update();
      };
      sync();
      root.addEventListener('change',e=>{
        const b=e.target;
        try { localStorage.setItem(key+b.dataset.k,b.checked?'1':'0'); } catch {stored=false}
        update();
      });
      window.addEventListener('storage',e=>{ if (!e.key || e.key.startsWith(key)) sync(); });
      let last = '';
      const check = () => {
        const day = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
        if(day!==last && day>='2027-12-31' && boxes.some(b=>!b.checked)) panel.open=true;
        last=day;
      };
      check();
      document.addEventListener('visibilitychange',check);
      setInterval(check,60000);
    }
  }
  customElements.define('geo-plan',GeoPlan);
})();
