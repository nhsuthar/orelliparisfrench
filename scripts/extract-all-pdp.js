const fs = require('fs');
const html = fs.readFileSync('product.html', 'utf8');

const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
const js = scriptMatch[1];

function extractObject(src, constName) {
  const start = src.indexOf(`const ${constName} =`);
  if (start === -1) return null;
  const braceStart = src.indexOf('{', start);
  let open = 0;
  let inStr = false;
  let strChar = '';
  for (let i = braceStart; i < src.length; i++) {
    const ch = src[i];
    if (!inStr && (ch === '"' || ch === "'" || ch === '`')) {
      inStr = true;
      strChar = ch;
    } else if (inStr && ch === strChar && src[i - 1] !== '\\') {
      inStr = false;
    } else if (!inStr) {
      if (ch === '{') open++;
      else if (ch === '}') {
        open--;
        if (open === 0) {
          return src.slice(start, i + 1) + ';';
        }
      }
    }
  }
  return null;
}

const p1 = extractObject(js, 'PDP_PRODUCTS');
const p2 = extractObject(js, 'PDP_TIMELINES_AND_GALENICS');
const p3 = extractObject(js, 'RITUAL_CONFIGS');

const fullTs = `// Extracted PDP data from product.html
export ${p1}

export ${p2}

export ${p3}
`;

fs.writeFileSync('lib/pdp-data.ts', fullTs, 'utf8');
console.log('Successfully written lib/pdp-data.ts, size:', fullTs.length);
