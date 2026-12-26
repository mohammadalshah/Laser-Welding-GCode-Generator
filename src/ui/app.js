// G-Code Generator — UI logic. Runs on src/ui/runtime.js; module sources are concatenated ahead of it by build.js.
class Component extends GCodeUI.Controller {
  static modules() {
    return {
      g: { fmt, dwellWord, strokeCount, zigzag, reposition, planSquare, checkSquare, generateSquare, checkSmallShape, generateSmallShape }, // core/gcode.js
      i: { tryParseFlexibleDouble, format3, tryReadInput, validateOnLeave, loadPresets, savePresets, saveGeneratedText },                  // core/input.js
      p: { niceStep, makeTransform, drawPlaceholder, drawFrame },                                                                         // ui/preview.js
      a: { parseProgram, formatDuration },                                                                                               // core/analyze.js
      mc: { DEFAULT_MACHINE, loadMachine, saveMachine, machineIssue, headerBlock, footerBlock, lineCount },                       // core/machine.js
      l: { strings, fill },                                                                                                              // ui/i18n.js
      sh: { TOL, SHAPES, offsetLoops, contourLoops, hatch, concentric, checkShape, estimateLines, generateShape, usesArcs },                     // tabs/shapes.js
      fo: { fontGlyph, fontHas },                                                                                                        // tabs/font.js
      tx: { estimateTextLines, layoutText, hatchGlyph, referenceShape, textFitsReference, checkText, generateText },                   // tabs/text.js
    };
  }
  state = {
    ready: false, lang: 'en', tab: 0, rectangle: true, machine: null, playing: false,
    jobs: [
      { f: { side: '15', cell: '5', F: '', t: '', o: '' }, msg: null, issues: [], confirm: false, lines: [], stats: null, text: '', preset: '', file: '' },
      { f: { l: '', d: '', o: '', F: '' }, rl: true, td: false, msg: null, issues: [], confirm: false, lines: [], stats: null, text: '', preset: '', file: '' },
      { f: { circle_r: '', ring_R: '', ring_r: '', triEq_a: '', triRight_a: '', triRight_b: '', polygon_n: '6', polygon_R: '', roundRect_w: '', roundRect_h: '', roundRect_cr: '', ellipse_rx: '', ellipse_ry: '', F: '', t: '0', o: '', angle: '0' },
        shape: 'circle', fill: 'hatch', contour: true, origin: 'center', msg: null, issues: [], confirm: false, lines: [], stats: null, text: '', preset: '', file: '' },
      { f: { txt: '', H: '5', sp: '1', ls: '8', F: '', rot: '0', sw: '0.8', o: '', angle: '0', refD: '25', refW: '', refH: '' },
        refType: 'none', style: 'line', align: 'left', origin: 'corner', msg: null, issues: [], confirm: false, lines: [], stats: null, text: '', preset: '', file: '' },
    ],
    presets: [[], [], [], []], naming: false, nameDraft: '',
  };
  canvasRef = GCodeUI.elementRef(); listRef = GCodeUI.elementRef(); hlRef = GCodeUI.elementRef();
  scrubRef = GCodeUI.elementRef(); posRef = GCodeUI.elementRef();
  parsed = [null, null, null, null]; pos = [0, 0, 0, 0]; timer = null;

  componentDidMount() {
    Promise.resolve().then(() => {
        this.loadModules();
        const { i, mc } = this;
        this.prevTab = this.state.tab; this.prevJob = this.jobIndex(this.state.tab); this.prevLang = this.state.lang;
        let lang = 'en';
        try { lang = localStorage.getItem('gcodegen.v2.lang') === 'ru' ? 'ru' : 'en'; } catch (e) {}
        document.documentElement.lang = lang;
        this.setState({ ready: true, lang, machine: mc.loadMachine(), presets: [i.loadPresets('square'), i.loadPresets('small'), i.loadPresets('shapes'), i.loadPresets('text')] }, () => this.refresh());
      });
    this.onResize = () => this.refresh();
    window.addEventListener('resize', this.onResize);
  }
  componentWillUnmount() { clearInterval(this.timer); window.removeEventListener('resize', this.onResize); }
  // The runtime passes only prevProps, so previous tab/lang are tracked here.
  componentDidUpdate() {
    const { tab, lang } = this.state;
    const activeJob = this.jobIndex(tab);
    if (this.prevTab !== tab || this.prevJob !== activeJob) {
      this.prevTab = tab; this.prevJob = activeJob;
      this.stop(); this.refresh();
    }
    else if (this.prevLang !== lang) this.refresh();
    this.prevLang = lang;
  }

  T() { this.loadModules(); return this.l.strings(this.state.lang); }
  loadModules() { if (!this.l) Object.assign(this, Component.modules()); }
  setJob(k, patch, cb) {
    this.setState(s => { const jobs = s.jobs.slice(); jobs[k] = { ...jobs[k], ...(typeof patch === 'function' ? patch(jobs[k]) : patch) }; return { jobs }; }, cb);
  }
  note(level, key, vars) { return { level, key, vars }; }

  // Reference shape for the Text tab, from the last generated layout and the current reference fields.
  currentRef() {
    const job = this.state.jobs[3];
    if (!this.textV || job.refType === 'none') return null;
    const num = s => { const r = this.i.tryParseFlexibleDouble(s); return r.ok ? r.value : 0; };
    return this.tx.referenceShape({ ...this.textV, refType: job.refType, refD: num(job.f.refD), refW: num(job.f.refW), refH: num(job.f.refH) });
  }
  // Keep the two preset stores and their paths independent in the shared Shapes tab.
  jobIndex(tab) {
    if (tab === 4) return this.state.rectangle ? 1 : 2;
    if (tab === 5) return 3;
    return tab === 0 ? 0 : -1;
  }
  refresh() {
    const k = this.jobIndex(this.state.tab);
    if (k < 0 || !this.p) return;
    const c = this.canvasRef.current;
    if (c) this.p.drawFrame(c, this.parsed[k], this.pos[k], { empty: this.T().emptyPreview, ref: k === 3 ? this.currentRef() : null });
    this.indicate(k);
  }
  indicate(k) {
    const P = this.parsed[k], n = P ? P.segs.length : 0;
    const s = this.scrubRef.current, hl = this.hlRef.current, list = this.listRef.current, lab = this.posRef.current;
    if (s) { s.max = String(n); s.value = String(this.pos[k]); s.disabled = !n; }
    const seg = P && this.pos[k] > 0 ? P.segs[this.pos[k] - 1] : null;
    if (hl) {
      if (seg) { hl.style.display = 'block'; hl.style.transform = 'translateY(' + seg.line * 20 + 'px)'; }
      else hl.style.display = 'none';
    }
    if (list && seg) {
      const y = seg.line * 20 + 8;
      if (y < list.scrollTop + 20 || y > list.scrollTop + list.clientHeight - 40) list.scrollTop = Math.max(0, y - list.clientHeight / 2);
    }
    if (lab) {
      lab.textContent = seg
        ? this.l.fill(this.T().lineLabel, { n: seg.line + 1 }) + '  ·  X' + this.g.fmt(seg.b.x) + ' Y' + this.g.fmt(seg.b.y) + '  ·  ' + this.pos[k] + ' / ' + n
        : (n ? '0 / ' + n : '');
    }
  }

  play() {
    const k = this.jobIndex(this.state.tab), P = this.parsed[k];
    if (k < 0) return;
    if (!P || !P.segs.length) return;
    clearInterval(this.timer);
    if (this.pos[k] >= P.segs.length) this.pos[k] = 0;
    const step = Math.max(1, this.props.pointsPerTick ?? 2);
    this.timer = setInterval(() => {
      this.pos[k] = Math.min(P.segs.length, this.pos[k] + step);
      if (this.jobIndex(this.state.tab) === k) this.refresh();
      if (this.pos[k] >= P.segs.length) this.stop();
    }, this.props.tickMs ?? 35);
    if (!this.state.playing) this.setState({ playing: true });
  }
  stop() {
    clearInterval(this.timer); this.timer = null;
    if (this.state.playing) this.setState({ playing: false });
  }

  focus(key) { const el = document.getElementById('f-' + key); if (el) { el.focus(); el.select(); } }

  // Never allow a previous export to survive an edit or a failed retry.
  invalidate(k) {
    this.stop();
    this.parsed[k] = null;
    this.pos[k] = 0;
    if (k === 3) this.textV = null;
    this.setJob(k, { text: '', file: '', lines: [], stats: null, issues: [], msg: null, confirm: false },
      () => { if (this.jobIndex(this.state.tab) === k) this.refresh(); });
  }

  editJob(k, patch) {
    this.invalidate(k);
    this.setJob(k, patch);
  }

  generate(k, force) {
    this.invalidate(k);
    const t = this.T(), job = this.state.jobs[k], m = this.state.machine;
    const problem = this.mc.machineIssue(m);
    if (problem) {
      this.setJob(k, { msg: this.note('error', problem) });
      return;
    }
    const spec = k === 0
      ? [['side', 'side', false], ['cell', 'cell', false], ['F', 'speed', false], ['t', 'wait', true], ['o', 'overlap', false]]
      : k === 1 ? [['l', 'length', false], ['d', 'width', false], ['o', 'overlap', false], ['F', 'speed', false]]
      : k === 3 ? [['H', 'charHeight', false], ['sp', 'letterSpacing', true], ['ls', 'lineSpacing', false], ['F', 'speed', false], ['rot', 'rotation', true]]
          .concat(job.style === 'filled' ? [['sw', 'strokeWidth', false], ['o', 'overlap', false], ['angle', 'angle', true]] : [])
          .concat(job.refType === 'circle' ? [['refD', 'refDiameter', false]] : job.refType === 'rect' ? [['refW', 'refW', false], ['refH', 'refH', false]] : [])
      : this.sh.SHAPES[job.shape].map(d => [job.shape + '_' + d, Component.DIM_LABELS[job.shape][d], false])
          .concat([['F', 'speed', false], ['t', 'wait', true], ['o', 'overlap', false]], job.fill === 'hatch' ? [['angle', 'angle', true]] : []);
    const f = { ...job.f }, v = {};
    for (const [key, label, zero] of spec) {
      const r = this.i.tryReadInput(f[key], zero, Component.SIGNED.includes(key));
      if (!r.ok) {
        this.setJob(k, { f, issues: [], confirm: false, msg: this.note('error', 'invalid', { field: label }) });
        setTimeout(() => this.focus(key));
        return;
      }
      v[key] = r.value; f[key] = r.formatted;
    }
    if (k === 1) {
      if (!job.rl && !job.td) { this.setJob(k, { f, issues: [], msg: this.note('warn', 'needDirection') }); return; }
      v.direction = job.rl ? 'RL' : 'TD';
    }
    if (k === 2) {
      for (const d of this.sh.SHAPES[job.shape]) v[d] = v[job.shape + '_' + d];
      Object.assign(v, { shape: job.shape, fill: job.fill, contour: job.contour, origin: job.origin, angle: v.angle || 0 });
    }
    if (k === 3) { Object.assign(v, { txt: job.f.txt, style: job.style, align: job.align, origin: job.origin, angle: v.angle || 0, rot: v.rot || 0, refType: job.refType }); }
    const chk = k === 0 ? this.g.checkSquare(v, m) : k === 1 ? this.g.checkSmallShape(v, m)
      : k === 3 ? (() => { const issues = this.tx.checkText(v); return { issues, lines: issues.some(x => x.level === 'error') ? 0 : this.tx.estimateTextLines(v) }; })()
      : (() => { const issues = this.sh.checkShape(v); return { issues, lines: issues.some(x => x.level === 'error') ? 0 : this.sh.estimateLines(v, m) }; })();
    const issues = chk.issues.slice();
    if (issues.some(x => x.level === 'error')) { this.setJob(k, { f, msg: null, issues, confirm: false }); return; }
    if (chk.lines > Component.HARD_LIMIT) {
      issues.push(this.note('error', 'tooLarge', { n: chk.lines, max: Component.HARD_LIMIT }));
      this.setJob(k, { f, msg: null, issues, confirm: false });
      return;
    }
    // Preflight limits work for expensive geometry. Enforce both limits again
    // using the actual output, including each reposition and profile line.
    const text = k === 0 ? this.g.generateSquare(v, m) : k === 1 ? this.g.generateSmallShape(v, m) : k === 3 ? this.tx.generateText(v, m) : this.sh.generateShape(v, m);
    if (!text) {
      this.setJob(k, { f, issues, msg: this.note('error', 'noPath') });
      return;
    }
    const actual = this.mc.lineCount(text);
    if (actual > Component.HARD_LIMIT) {
      this.setJob(k, { f, issues, msg: this.note('error', 'tooLarge', { n: actual, max: Component.HARD_LIMIT }) });
      return;
    }
    const maxLines = m.maxLines;
    if (actual > maxLines && !force) {
      issues.push(this.note('warn', 'tooMany', { n: actual, max: maxLines }));
      this.setJob(k, { f, msg: null, issues, confirm: true });
      return;
    }
    if (k === 3) this.textV = v;
    const P = this.a.parseProgram(text, m);
    this.parsed[k] = P; this.pos[k] = 0;
    const file = k === 0 ? 'square-' + f.side + 'x' + f.side + '-cell' + f.cell + '.tap'
      : k === 1 ? 'small-' + f.l + 'x' + f.d + '-' + v.direction + '.tap'
      : k === 3 ? 'text-' + (job.f.txt.trim().split(/\r?\n/)[0].replace(/[^0-9A-Za-z\u0400-\u04FF_-]+/g, '_').slice(0, 24) || 'text') + '-' + job.style + '.tap'
      : job.shape + '-' + this.sh.SHAPES[job.shape].map(d => f[job.shape + '_' + d]).join('x') + '-' + job.fill + '.tap';
    this.setJob(k, { f, msg: null, issues, confirm: false, text, lines: P.lines.map((s, i) => ({ i, n: i + 1, s })), stats: P.stats, file },
      () => { if (this.listRef.current) this.listRef.current.scrollTop = 0; this.refresh(); this.play(); });
  }

  async save(k) {
    const job = this.state.jobs[k];
    if (!job.text) return;
    const r = await this.i.saveGeneratedText(job.text, job.file || 'gcode.tap');
    if (this.state.jobs[k].text !== job.text || r.reason === 'cancelled') return;
    this.setJob(k, { msg: r.ok ? this.note('ok', 'saved', { name: r.name }) : this.note('warn', 'nothingToSave') });
  }

  static SIGNED = ['angle', 'rot']; // fields that accept negative values
  static HARD_LIMIT = 1000000; // lines; above this a job is refused even with "Generate anyway"

  // Presets
  kind(k) { return ['square', 'small', 'shapes', 'text'][k]; }
  static DIM_LABELS = {
    circle: { r: 'dimRadius' }, ring: { R: 'dimOuter', r: 'dimInner' }, triEq: { a: 'dimSide' },
    triRight: { a: 'dimLegX', b: 'dimLegY' }, polygon: { n: 'dimSides', R: 'dimCircum' },
    roundRect: { w: 'dimW', h: 'dimH', cr: 'dimCorner' }, ellipse: { rx: 'dimRx', ry: 'dimRy' },
  };
  static SHAPE_LABELS = { circle: 'shCircle', ring: 'shRing', triEq: 'shTriEq', triRight: 'shTriRight', polygon: 'shPolygon', roundRect: 'shRoundRect', ellipse: 'shEllipse' };
  setPresets(k, list) {
    this.i.savePresets(this.kind(k), list);
    this.setState(s => { const presets = s.presets.slice(); presets[k] = list; return { presets }; });
  }
  pickPreset(k, name) {
    const p = this.state.presets[k].find(x => x.name === name);
    if (!p) { this.setJob(k, { preset: '' }); return; }
    this.editJob(k, j => ({ preset: name, f: { ...j.f, ...p.values.f }, ...(k === 1 ? { rl: !!p.values.rl, td: !!p.values.td } : {}), ...(k === 2 ? { shape: p.values.shape || 'circle', fill: p.values.fill || 'hatch', contour: p.values.contour !== false, origin: p.values.origin || 'center' } : {}), ...(k === 3 ? { style: p.values.style || 'line', align: p.values.align || 'left', origin: p.values.origin || 'corner', refType: p.values.refType || 'none' } : {}) }));
  }
  confirmPreset(k) {
    const name = this.state.nameDraft.trim();
    if (!name) return;
    const job = this.state.jobs[k];
    const values = { f: job.f, ...(k === 1 ? { rl: job.rl, td: job.td } : {}), ...(k === 2 ? { shape: job.shape, fill: job.fill, contour: job.contour, origin: job.origin } : {}), ...(k === 3 ? { style: job.style, align: job.align, origin: job.origin, refType: job.refType } : {}) };
    this.setPresets(k, this.state.presets[k].filter(x => x.name !== name).concat([{ name, values }]));
    this.setState({ naming: false, nameDraft: '' });
    this.setJob(k, { preset: name });
  }
  deletePreset(k) {
    const name = this.state.jobs[k].preset;
    this.setPresets(k, this.state.presets[k].filter(x => x.name !== name));
    this.setJob(k, { preset: '' });
  }

  setMachine(patch) {
    this.state.jobs.forEach((_, index) => this.invalidate(index));
    const machine = { ...this.state.machine, ...patch };
    this.mc.saveMachine(machine);
    this.setState({ machine });
  }
  setLang(lang) { try { localStorage.setItem('gcodegen.v2.lang', lang); } catch (e) {} document.documentElement.lang = lang; this.setState({ lang }); }

  renderVals() {
    const t = this.T(), st = this.state, tab = st.tab, k = Math.max(0, this.jobIndex(tab)), job = st.jobs[k];
    const m = st.machine || {};
    const on = {}, blur = {};
    Object.keys(job.f).forEach(key => {
      on[key] = e => {
        const val = e.target.value;
        const patch = j => ({ f: { ...j.f, [key]: val } });
        if (key.startsWith('ref')) this.setJob(k, patch);
        else this.editJob(k, patch);
      };
      if (key === 'txt') return;
      blur[key] = e => {
        if (!this.i) return;
        const r = this.i.validateOnLeave(e.target.value, Component.SIGNED.includes(key));
        if (!r.ok) this.setJob(k, j => ({ f: { ...j.f, [key]: '' }, msg: this.note('error', 'invalidLeave') }));
        else this.setJob(k, j => ({ f: { ...j.f, [key]: r.text } }));
      };
    });
    const tone = {
      error: { fg: '#9A2F1E', bg: '#FBEDEA', border: '#E8B7AC' },
      warn: { fg: '#7A5A10', bg: '#FBF4E2', border: '#E6D3A0' },
      ok: { fg: '#1E5E40', bg: '#E9F5EE', border: '#B3D9C2' },
    };
    const render = x => {
      const vars = { ...(x.vars || {}) };
      if (vars.field) vars.field = t[vars.field] || vars.field;
      return { ...tone[x.level], text: this.l ? this.l.fill(t[x.key], vars) : '' };
    };
    const notes = (job.msg ? [job.msg] : []).concat(job.issues).map(render);
    const s = job.stats;
    const fmt1 = n => (Math.round(n * 10) / 10).toFixed(1);
    const stats = s && this.a ? {
      time: this.a.formatDuration(s.time),
      cut: fmt1(s.cutLen) + ' mm', rapid: fmt1(s.rapidLen) + ' mm',
      dwell: s.dwells + ' × ' + (s.dwells ? this.g.fmt(s.dwell / s.dwells) : 0) + ' s', lines: String(s.lines),
      note: this.l.fill(t.estNote, { f: m.rapidFeed }),
    } : null;
    const act = (on) => ({ bg: on ? '#206E85' : '#FFFFFF', fg: on ? '#FFFFFF' : '#55636C' });
    const tabCol = i => ({ bg: tab === i ? '#F4F7F9' : '#E2E9EE', fg: tab === i ? '#206E85' : '#55636C' });
    const setM = {};
    ['header', 'footer', 'programMode', 'programNumber', 'dwellFormat', 'interpolation', 'arcDirection'].forEach(key => { setM[key] = e => this.setMachine({ [key]: e.target.value }); });
    ['rapidFeed', 'maxLines'].forEach(key => {
      setM[key] = e => { const raw = e.target.value.replace(/[^\d.,]/g, ''); const n = Number(raw.replace(',', '.')); this.setMachine({ [key]: raw === '' ? '' : (isFinite(n) ? n : m[key]) }); };
    });

    return {
      ready: st.ready, t, f: job.f, job, on, blur, notes, stats,
      isJob: tab === 0 || tab === 4 || tab === 5, isText: tab === 5, isSquare: tab === 0, isShapeTab: tab === 4, isRectangle: k === 1, isShapes: k === 2, isMachine: tab === 2, isAbout: tab === 3,
      tab4: () => this.setState({ tab: 4, naming: false }), t4bg: tabCol(4).bg, t4fg: tabCol(4).fg,
      tab5: () => this.setState({ tab: 5, naming: false }), t5bg: tabCol(5).bg, t5fg: tabCol(5).fg,
      isFilled: k === 3 && job.style === 'filled',
      styleLine: () => this.editJob(3, { style: 'line' }), styleFilled: () => this.editJob(3, { style: 'filled' }),
      slOn: String(job.style !== 'filled'), slBg: act(job.style !== 'filled').bg, slFg: act(job.style !== 'filled').fg, sfOn: String(job.style === 'filled'), sfBg: act(job.style === 'filled').bg, sfFg: act(job.style === 'filled').fg,
      alignL: () => this.editJob(3, { align: 'left' }), alignC: () => this.editJob(3, { align: 'center' }), alignR: () => this.editJob(3, { align: 'right' }),
      aLOn: String(job.align === 'left'), aLBg: act(job.align === 'left').bg, aLFg: act(job.align === 'left').fg, aCOn: String(job.align === 'center'), aCBg: act(job.align === 'center').bg, aCFg: act(job.align === 'center').fg,
      aROn: String(job.align === 'right'), aRBg: act(job.align === 'right').bg, aRFg: act(job.align === 'right').fg,
      refNone: () => this.setJob(3, { refType: 'none' }, () => this.refresh()),
      refCircle: () => this.setJob(3, { refType: 'circle' }, () => this.refresh()),
      refRect: () => this.setJob(3, { refType: 'rect' }, () => this.refresh()),
      rNOn: String(job.refType === 'none' || !job.refType), rNBg: act(job.refType === 'none' || !job.refType).bg, rNFg: act(job.refType === 'none' || !job.refType).fg,
      rCOn: String(job.refType === 'circle'), rCBg: act(job.refType === 'circle').bg, rCFg: act(job.refType === 'circle').fg,
      rROn: String(job.refType === 'rect'), rRBg: act(job.refType === 'rect').bg, rRFg: act(job.refType === 'rect').fg,
      isRefCircle: job.refType === 'circle', isRefRect: job.refType === 'rect',
      showRefLegend: k === 3 && !!job.refType && job.refType !== 'none',
      blurRef: Object.fromEntries(['refD', 'refW', 'refH'].map(key => [key, e => { if (blur[key]) blur[key](e); setTimeout(() => this.refresh()); }])),
      pickTextOrigin: e => this.editJob(3, { origin: e.target.value }),
      selectedShape: k === 1 ? 'rectangle' : job.shape,
      shapeOpts: [{ v: 'rectangle', label: t.shRectangle },
        ...Object.entries(Component.SHAPE_LABELS).map(([v, key]) => ({ v, label: t[key] }))],
      dims: k === 2 && this.sh ? this.sh.SHAPES[job.shape].map(d => { const key = job.shape + '_' + d; return { key, id: 'f-' + key, label: t[Component.DIM_LABELS[job.shape][d]], value: job.f[key], on: on[key], blur: blur[key] }; }) : [],
      pickShape: e => {
        const shape = e.target.value;
        this.setState({ rectangle: shape === 'rectangle', naming: false });
        if (shape !== 'rectangle' && shape !== st.jobs[2].shape) {
          this.editJob(2, { shape, preset: '' });
        }
      },
      pickOrigin: e => this.editJob(2, { origin: e.target.value }),
      fillHatch: () => this.editJob(2, { fill: 'hatch' }), fillConc: () => this.editJob(2, { fill: 'concentric' }),
      isHatch: job.fill !== 'concentric',
      fhOn: String(job.fill !== 'concentric'), fhBg: act(job.fill !== 'concentric').bg, fhFg: act(job.fill !== 'concentric').fg,
      fcOn: String(job.fill === 'concentric'), fcBg: act(job.fill === 'concentric').bg, fcFg: act(job.fill === 'concentric').fg,
      toggleContour: e => this.editJob(2, { contour: e.target.checked }),
      tab0: () => this.setState({ tab: 0, naming: false }),
      tab2: () => this.setState({ tab: 2 }), tab3: () => this.setState({ tab: 3 }),
      t0sel: String(tab === 0), t2sel: String(tab === 2), t3sel: String(tab === 3), t4sel: String(tab === 4), t5sel: String(tab === 5),
      t0bg: tabCol(0).bg, t0fg: tabCol(0).fg,
      t2bg: tabCol(2).bg, t2fg: tabCol(2).fg, t3bg: tabCol(3).bg, t3fg: tabCol(3).fg,
      langEn: () => this.setLang('en'), langRu: () => this.setLang('ru'),
      lEnOn: String(st.lang === 'en'), lEnBg: act(st.lang === 'en').bg, lEnFg: act(st.lang === 'en').fg,
      lRuOn: String(st.lang === 'ru'), lRuBg: act(st.lang === 'ru').bg, lRuFg: act(st.lang === 'ru').fg,
      toggleRL: e => { const c = e.target.checked; this.editJob(1, c ? { rl: true, td: false } : { rl: false }); },
      toggleTD: e => { const c = e.target.checked; this.editJob(1, c ? { td: true, rl: false } : { td: false }); },
      gen: () => this.generate(k, false), genForce: () => this.generate(k, true), save: () => this.save(k),
      togglePlay: () => (st.playing ? this.stop() : this.play()),
      playLabel: st.playing ? t.pause : t.play,
      onScrub: e => { this.stop(); this.pos[k] = Number(e.target.value); this.refresh(); },
      onListClick: e => {
        const row = e.target.closest && e.target.closest('[data-line]');
        const P = this.parsed[k];
        if (!row || !P) return;
        const line = Number(row.getAttribute('data-line'));
        let idx = P.segs.findIndex(sg => sg.line >= line);
        if (idx < 0) idx = P.segs.length - 1;
        this.stop(); this.pos[k] = idx + 1; this.refresh();
      },
      canvasRef: this.canvasRef, scrubRef: this.scrubRef, posRef: this.posRef, listRef: this.listRef, hlRef: this.hlRef,
      lines: job.lines, hasLines: job.lines.length > 0, noLines: job.lines.length === 0,
      linesLabel: job.lines.length && this.l ? this.l.fill(t.linesCount, { n: job.lines.length }) : '',
      presetList: st.presets[k], naming: st.naming, notNaming: !st.naming, nameDraft: st.nameDraft,
      pickPreset: e => this.pickPreset(k, e.target.value),
      startPreset: () => this.setState({ naming: true, nameDraft: job.preset || '' }),
      cancelPreset: () => this.setState({ naming: false, nameDraft: '' }),
      editName: e => this.setState({ nameDraft: e.target.value }),
      nameKey: e => { if (e.key === 'Enter') this.confirmPreset(k); if (e.key === 'Escape') this.setState({ naming: false }); },
      confirmPreset: () => this.confirmPreset(k), deletePreset: () => this.deletePreset(k),
      arcEnabled: m.interpolation === 'arc',
      shapeNote: this.sh.usesArcs(job.shape, m) && (job.contour || job.fill === 'concentric')
        ? t.nativeNote : t.shapeNote,
      m, setM, disableNumber: m.programMode !== "always",
      resetMachine: () => this.setMachine({ ...this.mc.DEFAULT_MACHINE }),
    };
  }
}
