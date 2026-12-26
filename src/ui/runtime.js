// Minimal template runtime for G-Code Generator. No dependencies, works from file://.
// Template syntax (src/ui/app.html):
//   {{ path }}                          dotted lookup in text and attribute values
//   <template data-if="path">           rendered while the value is truthy
//   <template data-for="path" data-as="x">  repeated per list item ($index in scope)
//   onClick / onChange / onKeyDown / onBlur="{{ fn }}"   event handlers (onChange = live input)
//   ref="{{ r }}"                       sets r.current to the element
//   value / checked="{{ v }}"           set as DOM properties (controlled inputs)
// Logic: class Component extends GCodeUI.Controller { state; renderVals(); componentDidMount(); componentDidUpdate(); }
(function () {
  'use strict';
  const ONE = /^\{\{\s*([\w$.]+)\s*\}\}$/, ANY = /\{\{\s*[\w$.]+\s*\}\}/, SPLIT = /\{\{\s*([\w$.]+)\s*\}\}/;
  // Compile each template expression once. A single binding can return a
  // function, list or boolean. Only mixed text needs string conversion.
  function bindField(expression) {
    if (['true', 'false', 'null'].includes(expression) || /^-?\d+(?:\.\d+)?$/.test(expression)) {
      const literal = JSON.parse(expression);
      return () => literal;
    }
    const fields = expression.split('.');
    return model => fields.reduce((record, field) => record?.[field], model);
  }

  const str = value => value == null || value === false ? '' : String(value);

  function compile(template) {
    const single = ONE.exec(template);
    if (single) return bindField(single[1]);
    const fragments = template.split(SPLIT).map((part, index) =>
      index % 2 ? bindField(part) : () => part);
    return model => fragments.map(read => str(read(model))).join('');
  }
  const EVENTS = { onclick: 'click', onkeydown: 'keydown', onkeyup: 'keyup', onblur: 'blur', onfocus: 'focus', oninput: 'input' };
  function changeType(el) {
    const t = (el.getAttribute('type') || '').toLowerCase();
    return el.tagName === 'SELECT' || t === 'checkbox' || t === 'radio' || t === 'file' ? 'change' : 'input';
  }

  class View {
    constructor(content, app) {
      this.app = app; this.b = []; this.scope = null;
      const f = content.cloneNode(true);
      this.walk(f);
      this.start = document.createComment(''); this.end = document.createComment('');
      f.insertBefore(this.start, f.firstChild); f.appendChild(this.end);
      this.frag = f;
    }
    update(sc) { this.scope = sc; for (const fn of this.b) fn(sc); }
    unmount() {
      const f = document.createDocumentFragment();
      let n = this.start;
      while (n) { const nx = n.nextSibling; f.appendChild(n); if (n === this.end) break; n = nx; }
      this.frag = f;
    }
    walk(node) {
      for (const n of Array.from(node.childNodes)) {
        if (n.nodeType === 3) {
          if (ANY.test(n.data)) { const fn = compile(n.data); this.b.push(sc => { const v = str(fn(sc)); if (n.data !== v) n.data = v; }); }
        } else if (n.nodeType === 1) this.el(n);
      }
    }
    el(n) {
      if (n.tagName === 'TEMPLATE' && (n.hasAttribute('data-if') || n.hasAttribute('data-for'))) return this.block(n);
      const late = [];
      for (const a of Array.from(n.attributes)) {
        const name = a.name, val = a.value;
        if (name === 'defaultvalue') { n.removeAttribute(name); n.value = val; continue; }
        if (!ANY.test(val)) continue;
        n.removeAttribute(name);
        const fn = compile(val);
        if (name.startsWith('on')) {
          const type = name === 'onchange' ? changeType(n) : EVENTS[name] || name.slice(2);
          n.addEventListener(type, e => { const h = fn(this.scope); if (typeof h === 'function') this.app.batch(() => h(e)); });
        } else if (name === 'ref') {
          this.b.push(sc => { const r = fn(sc); if (typeof r === 'function') r(n); else if (r && r.current !== n) r.current = n; });
        } else if (name === 'checked') {
          this.b.push(sc => { const v = !!fn(sc); if (n.checked !== v) n.checked = v; });
        } else if (name === 'value') {
          (n.tagName === 'SELECT' ? late : this.b).push(sc => { const v = fn(sc), s = v == null ? '' : String(v); if (n.value !== s) n.value = s; });
        } else if (name === 'style') {
          this.b.push(sc => { const v = str(fn(sc)); if (n.__style !== v) { n.__style = v; n.style.cssText = v; } });
        } else {
          this.b.push(sc => {
            const v = fn(sc);
            if (v == null || v === false) n.removeAttribute(name);
            else { const s = v === true ? '' : String(v); if (n.getAttribute(name) !== s) n.setAttribute(name, s); }
          });
        }
      }
      this.walk(n);
      this.b.push(...late); // a select's value is applied after its options exist
    }
    block(t) {
      const anchor = document.createComment(''), content = t.content, app = this.app;
      t.replaceWith(anchor);
      if (t.hasAttribute('data-if')) {
        const visible = bindField(t.getAttribute('data-if'));
        let view = null, shown = false;
        this.b.push(sc => {
          if (visible(sc)) {
            if (!view) view = new View(content, app);
            view.update(sc);
            if (!shown) { shown = true; anchor.parentNode.insertBefore(view.frag, anchor); }
          } else if (shown) { shown = false; view.unmount(); }
        });
      } else {
        const items = bindField(t.getAttribute('data-for')), as = t.getAttribute('data-as') || 'item';
        const views = []; let last = null;
        this.b.push(sc => {
          const list = items(sc) || [];
          const same = list === last && views.length === list.length;
          last = list;
          const add = document.createDocumentFragment();
          for (let i = 0; i < list.length; i++) {
            const s = Object.create(sc); s[as] = list[i]; s.$index = i;
            let v = views[i];
            if (same) { v.scope = s; continue; } // unchanged list: keep DOM, refresh handler scope
            if (!v) { v = views[i] = new View(content, app); v.update(s); add.appendChild(v.frag); }
            else v.update(s);
          }
          if (add.firstChild) anchor.parentNode.insertBefore(add, anchor);
          while (views.length > list.length) views.pop().unmount();
        });
      }
    }
  }

  class Controller {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(u, cb) { this.__q.push(u); if (cb) this.__cb.push(cb); this.__app.schedule(); }
    forceUpdate(cb) { if (cb) this.__cb.push(cb); this.__app.schedule(); }
  }

  function mount(Cls, template, root, props) {
    const c = new Cls(props || {});
    c.__q = []; c.__cb = [];
    let view = null, mounted = false;
    const app = {
      pending: false, depth: 0,
      schedule() {
        if (app.depth || app.pending) return;
        app.pending = true;
        queueMicrotask(() => { if (app.pending) app.flush(); });
      },
      batch(fn) { app.depth++; try { fn(); } finally { app.depth--; } app.flush(); },
      flush() {
        app.pending = false;
        const prev = c.state; let s = prev;
        for (const u of c.__q.splice(0)) s = Object.assign({}, s, typeof u === 'function' ? u.call(c, s, c.props) : u);
        c.state = s;
        view.update(c.renderVals());
        const cbs = c.__cb.splice(0);
        if (mounted && c.componentDidUpdate) c.componentDidUpdate(c.props, prev);
        for (const f of cbs) f.call(c);
      },
    };
    c.__app = app;
    view = new View(template.content, app);
    view.update(c.renderVals());
    root.appendChild(view.frag);
    mounted = true;
    if (c.componentDidMount) c.componentDidMount();
    return c;
  }

  window.GCodeUI = { Controller, mount, elementRef: () => ({ current: null }) };
})();
