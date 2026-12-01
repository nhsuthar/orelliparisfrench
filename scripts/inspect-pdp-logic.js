const fs = require('fs');
const html = fs.readFileSync('product.html', 'utf8');

const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
const js = scriptMatch[1];

// Find timeline handling
const timelineMatch = js.match(/switchTimelineDay[\s\S]*?function/);
console.log('--- Timeline Function ---');
console.log(timelineMatch ? timelineMatch[0] : 'not found');

// Find pairings handling
const pairingsMatch = js.match(/renderRitualPairings[\s\S]*?function/);
console.log('--- Pairings Function ---');
console.log(pairingsMatch ? pairingsMatch[0].slice(0, 1500) : 'not found');
