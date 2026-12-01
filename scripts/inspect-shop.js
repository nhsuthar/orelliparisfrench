const fs = require('fs');

const html = fs.readFileSync('shop.html', 'utf8');
const headerIdx = html.indexOf('<header class="shop-header">');
const footerIdx = html.indexOf('<footer');
const shopMain = html.slice(headerIdx, footerIdx);

console.log('Shop main length:', shopMain.length);
fs.writeFileSync('scripts/shop-content.html', shopMain, 'utf8');
console.log('Saved to scripts/shop-content.html');
