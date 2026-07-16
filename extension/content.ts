/**
 * JSON Web Viewer - Minimal Content Script
 */

(function () {
  'use strict';

  if ((window as any).__JV_ACTIVE__) return;

  const NS = 'jv';
  const THEME_KEY = 'jv-theme';

  let jsonData: any = null;
  let rawText = '';

  // ─── Utility ─────────────────────────────────────────────────────────────────

  function el(tag: string, className?: string, text?: string): HTMLElement {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function getType(value: any): string {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    return typeof value;
  }

  // ─── Detection ───────────────────────────────────────────────────────────────

  function detectJSON(): boolean {
    if (document.contentType === 'application/json' || document.contentType === 'text/json') return true;
    const body = document.body;
    if (!body) return false;
    const kids = [...body.children];
    const isPre = kids.length === 1 && kids[0].tagName === 'PRE';
    const isBlank = kids.length === 0;
    if (!isPre && !isBlank) return false;
    const text = (isPre ? kids[0].textContent : body.textContent)?.trim() || '';
    if (!text || (text[0] !== '{' && text[0] !== '[')) return false;
    try {
      JSON.parse(text);
      return true;
    } catch (_) {
      return false;
    }
  }

  function getRawText(): string {
    const body = document.body;
    const kids = [...body.children];
    if (kids.length === 1 && kids[0].tagName === 'PRE') return kids[0].textContent?.trim() || '';
    return body.textContent?.trim() || '';
  }

  // ─── Tree Renderer ───────────────────────────────────────────────────────────

  function buildTree(key: string | null, value: any, depth: number, isLast: boolean): HTMLElement {
    const type = getType(value);
    const wrapper = el('div', `${NS}-node ${NS}-type-${type}`);
    const line = el('div', `${NS}-line`);

    if (type === 'object' || type === 'array') {
      const isArr = type === 'array';
      const entries = isArr ? (value as any[]).map((v, i) => [String(i), v]) : Object.entries(value);
      const isEmpty = entries.length === 0;
      const open  = isArr ? '[' : '{';
      const close = isArr ? ']' : '}';

      const toggle = el('span', `${NS}-toggle`);
      if (!isEmpty) {
        toggle.innerHTML = `<svg viewBox="0 0 10 10" fill="none"><path d="M2.5 3.5L5 6.5L7.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      }
      line.appendChild(toggle);

      const indent = el('span', `${NS}-indent`);
      indent.style.paddingLeft = depth * 20 + 'px';
      line.appendChild(indent);

      if (key !== null) {
        line.appendChild(el('span', `${NS}-key`, JSON.stringify(key)));
        line.appendChild(el('span', `${NS}-colon`, ': '));
      }

      line.appendChild(el('span', `${NS}-bracket ${NS}-open-bracket`, open));

      if (!isEmpty) {
        const countEl = el('span', `${NS}-count`, `${entries.length} ${isArr ? 'items' : 'keys'}`);
        line.appendChild(countEl);
      }

      if (!isLast) line.appendChild(el('span', `${NS}-comma`, ','));
      wrapper.appendChild(line);

      if (!isEmpty) {
        const children = el('div', `${NS}-children`);
        entries.forEach(([k, v], i) => {
          children.appendChild(buildTree(isArr ? null : k, v, depth + 1, i === entries.length - 1));
        });
        wrapper.appendChild(children);
      }

      const closingLine = el('div', `${NS}-closing-line`);
      const closingIndent = el('span', `${NS}-indent`);
      closingIndent.style.paddingLeft = depth * 20 + 'px';
      closingLine.appendChild(el('span', `${NS}-toggle ${NS}-toggle-leaf`));
      closingLine.appendChild(closingIndent);
      closingLine.appendChild(el('span', `${NS}-bracket ${NS}-close-bracket`, close));
      if (!isLast) closingLine.appendChild(el('span', `${NS}-comma`, ','));
      wrapper.appendChild(closingLine);

      if (!isEmpty) {
        toggle.addEventListener('click', (e) => { e.stopPropagation(); toggleNode(wrapper); });
        line.addEventListener('click', (e) => { e.stopPropagation(); toggleNode(wrapper); });
      }
    } else {
      const toggle = el('span', `${NS}-toggle ${NS}-toggle-leaf`);
      line.appendChild(toggle);
      const indent = el('span', `${NS}-indent`);
      indent.style.paddingLeft = depth * 20 + 'px';
      line.appendChild(indent);
      if (key !== null) {
        line.appendChild(el('span', `${NS}-key`, JSON.stringify(key)));
        line.appendChild(el('span', `${NS}-colon`, ': '));
      }
      const valueEl = el('span', `${NS}-value ${NS}-${type}`);
      valueEl.textContent = type === 'string' ? JSON.stringify(value) : String(value);
      line.appendChild(valueEl);
      if (!isLast) line.appendChild(el('span', `${NS}-comma`, ','));
      wrapper.appendChild(line);
    }

    return wrapper;
  }

  function toggleNode(nodeEl: HTMLElement) {
    nodeEl.classList.toggle(`${NS}-collapsed`);
  }

  // ─── Theme ───────────────────────────────────────────────────────────────────

  function applyTheme(theme: string) {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
    const btn = document.getElementById(`${NS}-theme-btn`);
    if (btn) {
      btn.innerHTML = theme === 'dark' 
        ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>` 
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`;
    }
  }

  // ─── Initialize ──────────────────────────────────────────────────────────────

  function init() {
    if (!detectJSON()) return;
    (window as any).__JV_ACTIVE__ = true;

    rawText = getRawText();
    try {
      jsonData = JSON.parse(rawText);
    } catch (_) {
      return;
    }

    document.documentElement.style.cssText = 'margin:0;padding:0;height:100%;';
    document.head.innerHTML = `
      <meta charset="UTF-8"/>
      <meta name="viewport" content="width=device-width,initial-scale=1"/>
      <title>JSON - ${window.location.hostname}</title>
    `;
    document.body.innerHTML = '';
    document.body.style.cssText = 'margin:0;padding:0;height:100%;background:var(--jv-bg);color:var(--jv-text-primary);';

    const rootEl = el('div');
    rootEl.id = `${NS}-root`;

    // Theme Toggle
    const themeBtn = el('button', `${NS}-theme-toggle`);
    themeBtn.id = `${NS}-theme-btn`;
    themeBtn.addEventListener('click', () => {
      const isDark = document.documentElement.dataset.theme === 'dark';
      applyTheme(isDark ? 'light' : 'dark');
    });
    rootEl.appendChild(themeBtn);

    // Main Content
    const content = el('main', `${NS}-content`);
    const treeNode = buildTree(null, jsonData, 0, true);
    treeNode.classList.add(`${NS}-root-node`);
    content.appendChild(treeNode);
    rootEl.appendChild(content);

    document.body.appendChild(rootEl);

    const stored = localStorage.getItem(THEME_KEY) || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(stored);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
