const fs = require('fs');
const https = require('https');

const fileId = '18G7UFAh1IDzepLpqANpn1I6XPg4eHbii';
const url = `https://drive.google.com/uc?export=download&id=${fileId}`;
const dest = 'public/dikkocare-brand.png';

function downloadFile(url, dest) {
  https.get(url, (res) => {
    if ([301, 302, 303, 307].includes(res.statusCode)) {
      let newUrl = res.headers.location;
      if (!newUrl.startsWith('http')) {
        const urlObj = new URL(url);
        newUrl = urlObj.origin + newUrl;
      }
      downloadFile(newUrl, dest);
    } else if (res.statusCode === 200) {
      let data = '';
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        
        // Let's do a quick check if it downloaded HTML by mistake
        const stats = fs.statSync(dest);
        const buffer = Buffer.alloc(10);
        const fd = fs.openSync(dest, 'r');
        fs.readSync(fd, buffer, 0, 10, 0);
        fs.closeSync(fd);
        
        const header = buffer.toString('utf8', 0, 10);
        if (header.includes('<!DOCTYPE') || header.includes('<html')) {
          console.error("Error: Downloaded HTML instead of image. Link might still be restricted or require a cookie.");
          process.exit(1);
        } else {
          console.log('Download completed. Size:', stats.size);
        }
      });
    } else {
      console.error(`Failed to download. Status code: ${res.statusCode}`);
      process.exit(1);
    }
  }).on('error', (err) => {
    console.error('Error downloading file:', err.message);
    process.exit(1);
  });
}

downloadFile(url, dest);
