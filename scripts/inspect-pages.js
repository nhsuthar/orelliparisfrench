const fs = require('fs');

function extractMain(file) {
  const html = fs.readFileSync(file, 'utf8');
  let main = '';
  // Check for <header class="shop-header"> or <main>
  const bodyIdx = html.indexOf('<body>');
  const navEnd = html.indexOf('</nav>', bodyIdx);
  const footerStart = html.indexOf('<footer', bodyIdx);
  
  if (navEnd !== -1 && footerStart !== -1) {
    main = html.slice(navEnd + 6, footerStart);
  }
  return main.trim();
}

console.log('=== SHOP.HTML ===');
const shopMain = extractMain('shop.html');
console.log('Length:', shopMain.length);
console.log(shopMain.slice(0, 1000));
