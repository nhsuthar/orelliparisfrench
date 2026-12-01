const fs = require('fs');
const html = fs.readFileSync('product.html', 'utf8');

const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
const js = scriptMatch[1];

const constMatches = js.match(/const\s+([A-Z0-9_]+)\s*=/g) || [];
console.log('Constants found:', constMatches);
