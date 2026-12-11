/** HTML helpers and the editable page that runs inside the editor frame (RichTextEditor.tsx). */

/* ------------------------------------------------------------------ helpers */

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** True when the text already holds HTML markup (the web saves the procedure as HTML). */
const looksLikeHtml = (s: string) => /<\/?[a-z][\s\S]*>/i.test(s);

/** Plain text from older records becomes paragraphs; HTML is used as it is. */
export function toEditorHtml(value: string) {
  if (!value) return '';
  if (looksLikeHtml(value)) return value;
  return value
    .split('\n')
    .map((line) => `<p>${line ? escapeHtml(line) : '<br>'}</p>`)
    .join('');
}

/** Readable text from the editor's HTML, for read-only views and word counts. */
export function htmlToText(value: string) {
  if (!value || !looksLikeHtml(value)) return value;
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function countWords(value: string) {
  const text = htmlToText(value).trim();
  return text ? text.split(/\s+/).length : 0;
}

/* ---------------------------------------------------------- web page inside */

export const buildPage = (initialHtml: string, placeholder: string) => `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>
  html, body { margin: 0; padding: 0; background: #fff; }
  body { font: 16px/1.6 -apple-system, Roboto, "Segoe UI", sans-serif; color: rgba(0,0,0,0.87); }
  #ed { min-height: 100vh; box-sizing: border-box; padding: 16px 20px; outline: none; word-wrap: break-word; }
  #ed.empty:before { content: attr(data-ph); color: #94a3b8; pointer-events: none; position: absolute; left: 20px; right: 20px; }
  #ed p { margin: 0 0 8px; }
  #ed h1 { font-size: 24px; margin: 8px 0; } #ed h2 { font-size: 20px; margin: 8px 0; } #ed h3 { font-size: 17px; margin: 8px 0; }
  #ed blockquote { margin: 8px 0; padding: 4px 14px; border-left: 3px solid #cbd5e1; color: #475569; }
  #ed pre { background: #f1f5f9; border-radius: 6px; padding: 10px 12px; font-family: monospace; white-space: pre-wrap; }
  #ed code { background: #f1f5f9; border-radius: 4px; padding: 1px 5px; font-family: monospace; font-size: 14px; }
  #ed a { color: #1565c0; }
  #ed table { border-collapse: collapse; width: 100%; margin: 8px 0; }
  #ed td { border: 1px solid #cbd5e1; padding: 6px 8px; min-width: 40px; }
  #ed hr { border: 0; border-top: 1px solid #cbd5e1; margin: 12px 0; }
</style></head>
<body>
<div id="ed" contenteditable="true" data-ph="${escapeHtml(placeholder)}"></div>
<script>
(function () {
  var ed = document.getElementById('ed');
  var saved = null;
  function post(type, data) { data = data || {}; data.type = type; var m = JSON.stringify(data); if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(m); else window.parent.postMessage(m, '*'); }
  function isEmpty() { return !ed.innerText.trim() && !ed.querySelector('img,table,hr'); }
  function words() { var t = ed.innerText.trim(); return t ? t.split(/\\s+/).length : 0; }
  function mark() { ed.classList.toggle('empty', isEmpty()); }
  function sync() { mark(); post('change', { html: isEmpty() ? '' : ed.innerHTML, words: words() }); }
  function q(name) { try { return document.queryCommandState(name); } catch (e) { return false; } }
  function state() {
    var block = '';
    try { block = String(document.queryCommandValue('formatBlock') || '').toLowerCase(); } catch (e) {}
    var align = q('justifyCenter') ? 'center' : q('justifyRight') ? 'right' : q('justifyFull') ? 'justify' : 'left';
    post('state', { bold: q('bold'), italic: q('italic'), underline: q('underline'), strike: q('strikeThrough'),
      ul: q('insertUnorderedList'), ol: q('insertOrderedList'), block: block, align: align });
  }
  function restore() {
    ed.focus();
    if (saved) { var s = window.getSelection(); s.removeAllRanges(); s.addRange(saved); }
  }
  function currentBlock() {
    var s = window.getSelection(); if (!s.rangeCount) return null;
    var n = s.anchorNode;
    while (n && n !== ed) {
      if (n.nodeType === 1 && /^(P|H[1-6]|LI|BLOCKQUOTE|PRE|DIV)$/.test(n.nodeName)) return n;
      n = n.parentNode;
    }
    return null;
  }
  function esc(t) { return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  document.addEventListener('selectionchange', function () {
    var s = window.getSelection();
    if (s.rangeCount && ed.contains(s.anchorNode)) { saved = s.getRangeAt(0).cloneRange(); state(); }
  });
  ed.addEventListener('input', sync);
  ed.addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('a')) e.preventDefault(); });

  window.cmd = function (name, arg) {
    restore();
    document.execCommand('styleWithCSS', false, true);
    var s = window.getSelection();
    switch (name) {
      case 'block': document.execCommand('formatBlock', false, '<' + arg + '>'); break;
      case 'link':
        if (s.isCollapsed) document.execCommand('insertHTML', false, '<a href="' + esc(arg) + '">' + esc(arg) + '</a>&nbsp;');
        else document.execCommand('createLink', false, arg);
        break;
      case 'code': document.execCommand('insertHTML', false, '<code>' + esc(s.toString() || 'code') + '</code>&#8203;'); break;
      case 'table':
        var row = '<tr><td><br></td><td><br></td><td><br></td></tr>';
        document.execCommand('insertHTML', false, '<table>' + row + row + row + '</table><p><br></p>');
        break;
      case 'lineHeight': var b = currentBlock(); if (b) b.style.lineHeight = arg; break;
      case 'clear':
        document.execCommand('removeFormat'); document.execCommand('unlink');
        document.execCommand('formatBlock', false, '<p>');
        break;
      default: document.execCommand(name, false, arg == null ? null : arg);
    }
    sync(); state();
  };
  window.setHTML = function (html) { ed.innerHTML = html; mark(); post('words', { words: words() }); };
  window.setHTML(${JSON.stringify(initialHtml).replace(/</g, '\\u003c')});
})();
true;
</script>
</body></html>`;
