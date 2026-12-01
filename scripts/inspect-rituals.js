const fs = require('fs');

const html = fs.readFileSync('rituals.html', 'utf8');
const headerIdx = html.indexOf('<section class="rituals-hero">') !== -1 
  ? html.indexOf('<section class="rituals-hero">') 
  : html.indexOf('</header>');
const footerIdx = html.indexOf('<footer');
const main = html.slice(headerIdx, footerIdx);

console.log('Rituals main length:', main.length);
fs.writeFileSync('scripts/rituals-content.html', main, 'utf8');
console.log('Saved to scripts/rituals-content.html');
