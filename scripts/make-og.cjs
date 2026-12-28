const sharp = require('sharp');
const path = require('path');
const root = path.join(__dirname, '..');
const W = 1200, H = 630;
const PX = 80, PY = 90, PWD = 380, PH = 450, R = 28;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<defs>
<radialGradient id="p" cx="8%" cy="0%" r="55%"><stop offset="0" stop-color="#4a1260" stop-opacity="0.75"/><stop offset="1" stop-color="#4a1260" stop-opacity="0"/></radialGradient>
<radialGradient id="g" cx="88%" cy="95%" r="45%"><stop offset="0" stop-color="#b8892a" stop-opacity="0.45"/><stop offset="1" stop-color="#b8892a" stop-opacity="0"/></radialGradient>
<linearGradient id="l" x1="0" x2="1"><stop offset="0" stop-color="#8a3fb0"/><stop offset="1" stop-color="#e6c35c"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="#0d0b0e"/>
<rect width="${W}" height="${H}" fill="url(#p)"/>
<rect width="${W}" height="${H}" fill="url(#g)"/>
<rect x="${PX}" y="${PY}" width="${PWD}" height="${PH}" rx="${R}" fill="none" stroke="#e6c35c" stroke-opacity="0.8" stroke-width="2"/>
<g transform="translate(0,-51)">
<g font-family="Arial, Helvetica, sans-serif">
<text x="540" y="190" font-size="22" letter-spacing="4.5" fill="#e6c35c">ADEKOYE ADEWALE (ADISA)</text>
<text x="540" y="285" font-size="40" fill="#f3ecd9" font-family="Georgia, serif" opacity="0">.</text>
</g>
<text x="538" y="285" font-size="72" font-family="Georgia, serif" fill="#f6efdc">Known as Akanda</text>
<rect x="540" y="326" width="590" height="2" fill="url(#l)"/>
<g font-family="Arial, Helvetica, sans-serif" font-size="30" fill="#b9b4bd">
<text x="540" y="392">Lead Software Engineer &amp; E-Commerce</text>
<text x="540" y="436">Platform Manager, serving 50+ global</text>
<text x="540" y="480">brands from Lagos, Nigeria.</text>
<text x="540" y="560" font-size="24" letter-spacing="3" fill="#e6c35c">AKANDA.DEV</text>
</g></g></svg>`;

(async () => {
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${PWD}" height="${PH}"><rect width="${PWD}" height="${PH}" rx="${R}" fill="#fff"/></svg>`);
  const photo = await sharp(path.join(root, 'public/images/adekoye-adewale-profile.webp'))
    .resize(PWD, PH, { fit: 'cover', position: 'top' })
    .composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  await sharp(Buffer.from(svg))
    .composite([{ input: photo, left: PX, top: PY }])
    .png().toFile(path.join(root, 'src/app/opengraph-image.png'));
})();



