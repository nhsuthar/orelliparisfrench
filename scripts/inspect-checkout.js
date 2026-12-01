const fs = require('fs');

function inspectPage(file) {
  const html = fs.readFileSync(file, 'utf8');
  let startIdx = html.indexOf('<div class="checkout-header">');
  if (startIdx === -1) startIdx = html.indexOf('<body');
  const footerIdx = html.indexOf('<footer');
  console.log(`=== ${file} ===`);
  console.log('Range:', startIdx, 'to', footerIdx, 'length:', footerIdx - startIdx);
  const main = html.slice(startIdx, footerIdx !== -1 ? footerIdx : undefined);
  fs.writeFileSync(`scripts/${file}.main.html`, main, 'utf8');
  console.log('Saved to scripts/' + file + '.main.html');
}

inspectPage('checkout.html');
inspectPage('order-confirmation.html');
