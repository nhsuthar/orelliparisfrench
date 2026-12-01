const fs = require('fs');
const html = fs.readFileSync('product.html', 'utf8');

// extract the PDP_PRODUCTS definition
const startIdx = html.indexOf('const PDP_PRODUCTS = {');
// find where PDP_PRODUCTS ends
const endIdx = html.indexOf('// Current Product Loaded');
const pdpCode = html.slice(startIdx, endIdx);

fs.writeFileSync('lib/pdp-data.ts', `// Auto-extracted PDP data from product.html
${pdpCode}
export { PDP_PRODUCTS };
`, 'utf8');

console.log('Saved to lib/pdp-data.ts');
