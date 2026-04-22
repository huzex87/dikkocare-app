import fs from 'fs';
const html = fs.readFileSync('public/dikkocare-brand.png', 'utf8');
const match = html.match(/href="(\/uc\?export=download[^"]+)"/);
if (match) {
    console.log('Confirmation link found:', match[1]);
} else {
    console.log('No confirmation link found.');
    // Let's print out some parts of the HTML
    console.log(html.substring(0, 500));
    fs.writeFileSync('debug.html', html);
}
