/* Icon gallery. Reads the generated manifest and renders Prismata's own icons in their
   groups, then Lucide's, with a search, a size switch and a detail for the chosen icon.
   Without JavaScript the chapter still states where the complete list lives. */
(function () {
  'use strict';
  const mount = document.getElementById('icon-gallery');
  if (!mount) return;

  const SVG = 'http://www.w3.org/2000/svg';
  const SIZES = [16, 20, 24, 40];
  const LUCIDE_SHOWN = 300;
  const manifestUrl = mount.dataset.manifest;
  const base = manifestUrl.replace(/manifest\.json$/, '');
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* A Lucide file is drawn in its own view box (1 1 22 22, IC-1.5) with its fill, stroke and
     overflow on the root, so the file's root attributes come across with its children. */
  const lucide = new Map();
  const lucideFile = (id) => {
    if (!lucide.has(id)) {
      lucide.set(id, fetch(`${base}${id}.svg`).then((r) => r.text())
        .then((text) => new DOMParser().parseFromString(text, 'image/svg+xml').documentElement));
    }
    return lucide.get(id);
  };

  const draw = (icon, size) => {
    const art = document.createElementNS(SVG, 'svg');
    art.setAttribute('aria-hidden', 'true');
    art.setAttribute('focusable', 'false');
    art.setAttribute('viewBox', '0 0 24 24');
    art.style.width = art.style.height = `${size}px`;
    if (icon.source === 'prismata') {
      /* Prismata's own are symbols in the sprite, each carrying its 2px non-scaling stroke. */
      const use = document.createElementNS(SVG, 'use');
      use.setAttribute('href', `${base}../icons.svg#${icon.id}`);
      art.append(use);
    } else {
      lucideFile(icon.id).then((root) => {
        for (const a of Array.from(root.attributes)) if (a.name !== 'xmlns') art.setAttribute(a.name, a.value);
        art.replaceChildren(...Array.from(root.childNodes, (n) => document.importNode(n, true)));
      }).catch(() => { art.replaceChildren(); });
    }
    return art;
  };

  fetch(manifestUrl).then((r) => r.json()).then((data) => {
    mount.textContent = '';
    const byId = new Map(data.icons.map((i) => [i.id, i]));
    /* A 16px drawing is shown with its icon, not as an icon of its own. */
    const shown = data.icons.filter((i) => !i.drawnFor);
    const own = shown.filter((i) => i.source === 'prismata');
    const others = shown.filter((i) => i.source !== 'prismata');
    let size = 24;
    let open = null;

    const controls = el('div', 'icon-controls');
    const label = el('label', 'icon-search', 'Search icons');
    label.htmlFor = 'icon-search';
    const input = el('input', 'pr-input');
    input.type = 'search';
    input.id = 'icon-search';
    input.placeholder = 'workspace, arrow, calendar…';
    input.setAttribute('aria-describedby', 'icon-count');
    label.append(input);

    const sizes = el('div', 'pr-group icon-sizes');
    sizes.setAttribute('role', 'group');
    sizes.setAttribute('aria-label', 'Icon size');
    for (const s of SIZES) {
      const b = el('button', 'pr-button', String(s));
      b.type = 'button';
      b.dataset.size = String(s);
      b.setAttribute('aria-pressed', String(s === size));
      b.setAttribute('aria-label', `${s} pixels`);
      sizes.append(b);
    }
    controls.append(label, sizes);

    const count = el('p', 'stage-note');
    count.id = 'icon-count';
    count.setAttribute('role', 'status');
    const results = el('div', 'icon-results');
    const more = el('p', 'stage-note');
    mount.append(controls, count, results, more);

    const detail = (icon) => {
      const item = el('li', 'icon-detail');
      item.id = 'icon-detail';
      const row = el('div', 'icon-detail-sizes');
      for (const s of SIZES) {
        const figure = el('figure');
        figure.append(draw(icon, s), el('figcaption', null, `${s}`));
        row.append(figure);
      }
      const small = icon.small && byId.get(icon.small);
      if (small) {
        const figure = el('figure', 'icon-detail-small');
        figure.append(draw(small, 16), el('figcaption', null, `${small.id}, its 16px drawing`));
        row.append(figure);
      }
      item.append(row);
      const facts = el('dl', 'icon-detail-facts');
      const fact = (term, value) => { if (value) facts.append(el('dt', null, term), el('dd', null, value)); };
      fact('Source', icon.source === 'prismata' ? `Prismata's own, ${icon.group}` : 'Lucide, under the ISC License');
      fact('Used by', icon.usedBy && icon.usedBy.join(', '));
      fact('Reach', icon.reach && `Keeps the size R-65 drew it: enlarged ${icon.reach.toFixed(2)} times about its centre, so it passes its box (IC-2.1 A).`);
      fact('Tight by design', icon.tight);
      item.append(facts);
      return item;
    };

    const cell = (icon) => {
      const item = el('li', 'icon-cell');
      const pick = el('button', 'icon-pick');
      pick.type = 'button';
      pick.dataset.id = icon.id;
      pick.setAttribute('aria-expanded', String(open === icon.id));
      pick.append(draw(icon, size), el('code', null, icon.id));
      item.append(pick);
      return item;
    };

    const section = (title, icons) => {
      const wrap = el('section', 'icon-section');
      wrap.append(el('h3', 'icon-group-title', `${title} (${icons.length})`));
      const grid = el('ul', 'icon-grid');
      for (const icon of icons) {
        grid.append(cell(icon));
        if (open === icon.id) grid.append(detail(icon));
      }
      wrap.append(grid);
      return wrap;
    };

    const matches = (needle) => (i) => !needle || i.id.includes(needle) || i.name.toLowerCase().includes(needle)
      || (i.group || '').toLowerCase().includes(needle) || (i.usedBy || []).some((c) => c.toLowerCase().includes(needle));

    const render = () => {
      const query = input.value.trim();
      const test = matches(query.toLowerCase());
      const mine = own.filter(test);
      const theirs = others.filter(test);
      if (open && ![...mine, ...theirs.slice(0, LUCIDE_SHOWN)].some((i) => i.id === open)) open = null;

      const fragment = document.createDocumentFragment();
      for (const group of data.groups || []) {
        const icons = mine.filter((i) => i.group === group);
        if (icons.length) fragment.append(section(group, icons));
      }
      if (theirs.length) fragment.append(section('Lucide', theirs.slice(0, LUCIDE_SHOWN)));
      results.replaceChildren(fragment);

      const total = mine.length + theirs.length;
      count.textContent = query
        ? `${total} icons match “${query}”: ${mine.length} of Prismata's own and ${theirs.length} from Lucide.`
        : `${own.length} of Prismata's own icons, ${data.icons.length - shown.length} of them with a 16px drawing, and ${others.length} derived from Lucide under the ISC License.`;
      more.textContent = theirs.length > LUCIDE_SHOWN
        ? `Showing the first ${LUCIDE_SHOWN} of Lucide's ${theirs.length}. Narrow the search to see the rest.`
        : '';
    };

    results.addEventListener('click', (event) => {
      const pick = event.target.closest('.icon-pick');
      if (!pick) return;
      open = open === pick.dataset.id ? null : pick.dataset.id;
      render();
      const again = results.querySelector(`.icon-pick[data-id="${CSS.escape(pick.dataset.id)}"]`);
      if (again) again.focus();
    });
    sizes.addEventListener('click', (event) => {
      const b = event.target.closest('button[data-size]');
      if (!b) return;
      size = Number(b.dataset.size);
      for (const x of sizes.children) x.setAttribute('aria-pressed', String(x === b));
      render();
    });

    render();
    let pending;
    input.addEventListener('input', () => {
      clearTimeout(pending);
      pending = setTimeout(render, 120);
    });
  }).catch(() => {
    mount.textContent = 'The icon manifest could not be loaded. It is at assets/icons/manifest.json.';
  });
})();
