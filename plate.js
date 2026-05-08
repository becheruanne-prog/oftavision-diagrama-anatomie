// Shared library logic for hotspot illustrations.
// Each plate provides PARTS array + SVG inline, this module wires it up.

window.OftaPlate = {
  init({ parts, related, leaders }) {
    const hsLayer = document.getElementById('hsLayer');
    const panelContent = document.getElementById('panelContent');
    const indexNum = document.getElementById('indexNum');
    const calloutsSvg = document.getElementById('callouts');
    const modesEl = document.getElementById('modes');

    function renderHotspots() {
      hsLayer.innerHTML = '';
      parts.forEach((p, i) => {
        const el = document.createElement('button');
        el.className = 'hs';
        el.dataset.id = p.id;
        el.style.left = (p.x / 1000 * 100) + '%';
        el.style.top  = (p.y / 700  * 100) + '%';
        el.innerHTML = `<span class="ring"></span><span class="num">${i+1}</span>`;
        el.addEventListener('click', () => selectPart(p.id));
        el.addEventListener('mouseenter', () => selectPart(p.id));
        hsLayer.appendChild(el);
      });
    }

    function renderCallouts() {
      if (!calloutsSvg || !leaders) return;
      let html = '';
      parts.forEach(p => {
        const L = leaders[p.id];
        if (!L) return;
        html += `
          <line x1="${p.x}" y1="${p.y}" x2="${L.tx}" y2="${L.ty}"/>
          <circle class="tip" cx="${p.x}" cy="${p.y}" r="1.6"/>
          <text x="${L.tx}" y="${L.ty - 14}" text-anchor="${L.anchor}">${p.name}</text>
          <text class="latin" x="${L.tx}" y="${L.ty - 1}" text-anchor="${L.anchor}">${p.latin}</text>
        `;
      });
      calloutsSvg.innerHTML = html;
    }

    function renderPanel(part, idx) {
      if (!part) {
        panelContent.innerHTML = `
          <h2 class="part-name">${document.title.split('—')[0].trim()}</h2>
          <p class="part-latin">Treci cursorul peste un reper</p>
          <p class="part-desc">Cele <strong>${parts.length} repere</strong> ale acestei planșe sunt marcate pe ilustrație. Treci cursorul peste fiecare pentru detalii clinice și legături cu afecțiunile pe care le tratăm la Oftavision.</p>
          <div class="part-tags">
            <span class="tag accent">${parts.length} repere</span>
          </div>
        `;
        indexNum.textContent = `— / ${String(parts.length).padStart(2,'0')}`;
        return;
      }
      indexNum.textContent = String(idx+1).padStart(2,'0') + ' / ' + String(parts.length).padStart(2,'0');
      panelContent.innerHTML = `
        <h2 class="part-name">${part.name}</h2>
        <p class="part-latin">${part.latin}</p>
        <div class="part-tags">
          ${(part.tags||[]).map((t,j) => `<span class="tag ${j===0?'accent':''}">${t}</span>`).join('')}
        </div>
        <p class="part-desc">${part.desc}</p>
        ${(part.stats||[]).length ? `<div class="stat-row">
          ${part.stats.map(([k,v]) => `<div class="stat"><div class="stat-label">${k}</div><div class="stat-value">${v}</div></div>`).join('')}
        </div>` : ''}
      `;
      panelContent.style.opacity = '1';
      panelContent.style.transform = 'none';
    }

    function selectPart(id) {
      const idx = parts.findIndex(p => p.id === id);
      document.querySelectorAll('.hs').forEach(el => {
        el.classList.toggle('active', el.dataset.id === id);
      });
      renderPanel(parts[idx], idx);
    }

    function setMode(mode) {
      if (!modesEl) return;
      modesEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
      if (mode === 'interactive') {
        hsLayer.style.display = '';
        if (calloutsSvg) calloutsSvg.style.display = 'none';
      } else if (mode === 'labels') {
        hsLayer.style.display = 'none';
        if (calloutsSvg) calloutsSvg.style.display = '';
      } else {
        hsLayer.style.display = 'none';
        if (calloutsSvg) calloutsSvg.style.display = 'none';
      }
    }
    if (modesEl) {
      modesEl.addEventListener('click', e => {
        if (e.target.tagName === 'BUTTON') setMode(e.target.dataset.mode);
      });
    }

    // related links
    const relList = document.getElementById('relatedList');
    if (relList && related) {
      relList.innerHTML = related.map(r =>
        `<a class="related-item" href="${r.href}"><span>${r.label}</span><span class="arrow">→</span></a>`
      ).join('');
    }

    renderHotspots();
    renderCallouts();
    renderPanel(null);
    if (parts[0]) setTimeout(() => selectPart(parts[0].id), 400);
  }
};
