const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const inputFile = process.argv[2];
const outputFile = process.argv[3];

if (!inputFile || !outputFile) {
  console.error('Usage: node generate-pdf.js <input.html> <output.pdf>');
  process.exit(1);
}

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // A4 viewport
  await page.setViewport({
    width: 1200,
    height: 1680,
    deviceScaleFactor: 1
  });

  const filePath = 'file://' + path.resolve(inputFile);
  console.log('Loading:', filePath);

  await page.goto(filePath, {
    waitUntil: 'networkidle0',
    timeout: 30000
  });

  // Wait for fonts
  await page.evaluate(() => document.fonts.ready);

  // Trigger all reveal animations
  await page.evaluate(() => {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  });

  await new Promise(r => setTimeout(r, 500));

  // Get full page height for continuous PDF
  const fullHeight = await page.evaluate(() => document.documentElement.scrollHeight);

  await page.pdf({
    path: outputFile,
    width: '210mm',
    height: fullHeight + 'px',
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
    scale: 1
  });

  console.log('PDF generated:', outputFile);
  await browser.close();
})();
