const http = require('http');
const puppeteer = require('puppeteer');

const PORT = 3456;

const sendJSON = (res, data, status = 200) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/generate-pdf') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const { html, filename } = JSON.parse(body);

        const browser = await puppeteer.launch({
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });
        await page.evaluate(() => document.fonts.ready);

        // Trigger reveal animations
        await page.evaluate(() => {
          document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
        });

        await new Promise(r => setTimeout(r, 500));

        const pdfBuffer = await page.pdf({
          width: '210mm',
          height: '297mm',
          printBackground: true,
          margin: { top: 0, right: 0, bottom: 0, left: 0 },
          scale: 1
        });

        await browser.close();

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${filename || 'propuesta.pdf'}"`);
        res.send(pdfBuffer);

      } catch (err) {
        console.error('Error:', err);
        sendJSON(res, { error: err.message }, 500);
      }
    });
  } else if (req.method === 'GET' && req.url === '/ping') {
    sendJSON(res, { ok: true });
  } else {
    sendJSON(res, { error: 'Not found' }, 404);
  }
});

server.listen(PORT, () => {
  console.log(`PDF server running on http://localhost:${PORT}`);
});
