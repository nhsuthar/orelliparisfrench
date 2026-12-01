const fs = require('fs');
const html = fs.readFileSync('product.html', 'utf8');

const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
const js = scriptMatch[1];

// Find where currentTimelineData is set
const idx = js.indexOf('currentTimelineData');
console.log(js.slice(idx - 100, idx + 800));
