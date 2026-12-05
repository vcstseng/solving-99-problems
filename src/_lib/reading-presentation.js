// Display-only numbering: source text, source metadata and anchor IDs stay intact.
const digits = { '零':0, '一':1, '二':2, '三':3, '四':4, '五':5, '六':6, '七':7, '八':8, '九':9 };
const number = text => {
  if (/^\d+$/.test(text)) return Number(text);
  if (/^[A-Z]$/.test(text)) return text.charCodeAt(0) - 64;
  if (text.includes('十')) { const [t,u] = text.split('十'); return (t ? digits[t] : 1)*10 + (u ? digits[u] : 0); }
  return digits[text];
};
const prefix = /^(?:(步驟|原則)\s*)?(\d{1,2}|[一二三四五六七八九十]{1,3}|[A-Z])\s*(?:[、：:｜|]|[.．](?!\d))\s*/;
export function readingFields(fields) {
  const order = ['問題分類','探索狀態','案例類型','英文名稱'];
  return Object.fromEntries(Object.entries(fields).sort(([a],[b]) => {
    const rank = label => order.includes(label) ? order.indexOf(label) : order.length;
    return rank(a)-rank(b);
  }));
}
export function readingLabel(title, index) {
  const value = String(title);
  const match = value.match(prefix);
  if (index != null) return `${String(index).padStart(2,'0')}｜${value.replace(prefix,'')}`;
  if (!match) return value;
  return `${match[1] || ''}${String(number(match[2])).padStart(2,'0')}｜${value.slice(match[0].length)}`;
}
export function readingHeadings(html, index) {
  return String(html).replace(/(<h[2-6]\b[^>]*>)([\s\S]*?)(<\/h[2-6]>)/g, (_,open,body,close) => {
    const plain = body.replace(/<[^>]*>/g,'');
    const formatted = readingLabel(plain, index);
    if (formatted === plain) return open + body + close;
    const oldPrefix = plain.match(prefix)?.[0] || '';
    const newPrefix = formatted.slice(0, formatted.length - (plain.length - oldPrefix.length));
    let remaining = oldPrefix.length;
    // Keep inline emphasis, links and other Markdown formatting intact.
    const rest = body.split(/(<[^>]*>)/g).map(part => {
      if (part.startsWith('<')) return part;
      const count = Math.min(remaining,part.length); remaining -= count;
      return part.slice(count);
    }).join('');
    return open + newPrefix + rest + close;
  });
}
