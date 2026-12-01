const fs = require('fs');

const html = fs.readFileSync('product.html', 'utf8');
const navEnd = html.indexOf('</nav>');
const footerStart = html.indexOf('<footer');
const main = html.slice(navEnd + 6, footerStart);

console.log('Product main length:', main.length);
fs.writeFileSync('scripts/product-content.html', main, 'utf8');
console.log('Saved to scripts/product-content.html');
