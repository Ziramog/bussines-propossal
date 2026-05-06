const puppeteer = require('puppeteer');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Mobile viewport (iPhone 12 Pro)
  await page.setViewport({
    width: 375,
    height: 812,
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2
  });

  // Load local HTML file
  const filePath = 'file://' + path.resolve('Propuesta_Farias_v5.html');
  console.log('Loading:', filePath);

  await page.goto(filePath, {
    waitUntil: 'networkidle0',
    timeout: 30000
  });

  // Wait for fonts and animations
  await page.evaluate(() => {
    document.fonts.ready.then(() => {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    });
  });

  await new Promise(r => setTimeout(r, 1000));

  // Generate PNG screenshot
  const pngPath = path.resolve('Propuesta_Wolfim_Preview.png');

  await page.screenshot({
    path: pngPath,
    fullPage: true,
    omitBackground: false
  });

  console.log('PNG generated:', pngPath);
  await browser.close();
})();
