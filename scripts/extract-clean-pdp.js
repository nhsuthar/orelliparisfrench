const fs = require('fs');
const html = fs.readFileSync('product.html', 'utf8');

const startMarker = 'const PDP_PRODUCTS = {';
const startIdx = html.indexOf(startMarker);
const endMarker = '};';
// Find the matching closing bracket for PDP_PRODUCTS
let openBraces = 0;
let inString = false;
let strChar = '';
let endIdx = -1;

for (let i = startIdx + startMarker.length - 1; i < html.length; i++) {
  const ch = html[i];
  if (!inString && (ch === '"' || ch === "'" || ch === '`')) {
    inString = true;
    strChar = ch;
  } else if (inString && ch === strChar && html[i - 1] !== '\\') {
    inString = false;
  } else if (!inString) {
    if (ch === '{') openBraces++;
    else if (ch === '}') {
      openBraces--;
      if (openBraces === 0) {
        endIdx = i + 1;
        break;
      }
    }
  }
}

const pdpCode = html.slice(startIdx, endIdx);

// Also extract RITUAL_PAIRINGS and GALENIC_PROFILES if present
let extraCode = '';
if (html.includes('const RITUAL_PAIRINGS = {')) {
  const rStart = html.indexOf('const RITUAL_PAIRINGS = {');
  // find end
  let rBraces = 0;
  let rEnd = -1;
  let rStr = false;
  let rChar = '';
  for (let i = rStart + 'const RITUAL_PAIRINGS = {'.length - 1; i < html.length; i++) {
    const ch = html[i];
    if (!rStr && (ch === '"' || ch === "'" || ch === '`')) {
      rStr = true;
      rChar = ch;
    } else if (rStr && ch === rChar && html[i - 1] !== '\\') {
      rStr = false;
    } else if (!rStr) {
      if (ch === '{') rBraces++;
      else if (ch === '}') {
        rBraces--;
        if (rBraces === 0) {
          rEnd = i + 1;
          break;
        }
      }
    }
  }
  if (rEnd !== -1) extraCode += '\n\n' + html.slice(rStart, rEnd) + ';';
}

if (html.includes('const GALENIC_PROFILES = {')) {
  const gStart = html.indexOf('const GALENIC_PROFILES = {');
  let gBraces = 0;
  let gEnd = -1;
  let gStr = false;
  let gChar = '';
  for (let i = gStart + 'const GALENIC_PROFILES = {'.length - 1; i < html.length; i++) {
    const ch = html[i];
    if (!gStr && (ch === '"' || ch === "'" || ch === '`')) {
      gStr = true;
      gChar = ch;
    } else if (gStr && ch === gChar && html[i - 1] !== '\\') {
      gStr = false;
    } else if (!gStr) {
      if (ch === '{') gBraces++;
      else if (ch === '}') {
        gBraces--;
        if (gBraces === 0) {
          gEnd = i + 1;
          break;
        }
      }
    }
  }
  if (gEnd !== -1) extraCode += '\n\n' + html.slice(gStart, gEnd) + ';';
}

fs.writeFileSync('lib/pdp-data.ts', `// Pure data extracted from product.html
export ${pdpCode};
${extraCode}
`, 'utf8');

console.log('Successfully created lib/pdp-data.ts');
