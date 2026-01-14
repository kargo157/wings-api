const https = require('https');
const fs = require('fs');
const path = require('path');

/**
 * Download AWS RDS CA Certificate Bundle
 * Required for SSL connections to RDS/Aurora
 */

const CERT_URL = 'https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem';
const CERT_PATH = path.resolve(__dirname, '..', 'config', 'rds-ca-bundle.pem');

console.log('Downloading AWS RDS CA Certificate Bundle...');
console.log(`URL: ${CERT_URL}`);
console.log(`Destination: ${CERT_PATH}`);

const file = fs.createWriteStream(CERT_PATH);

https.get(CERT_URL, (response) => {
    if (response.statusCode !== 200) {
        console.error(`✗ Failed to download: HTTP ${response.statusCode}`);
        process.exit(1);
    }

    response.pipe(file);

    file.on('finish', () => {
        file.close();
        console.log('✓ Certificate downloaded successfully');
        console.log(`  Saved to: ${CERT_PATH}`);
        console.log('  You can now use SSL connections to AWS RDS/Aurora');
    });
}).on('error', (err) => {
    fs.unlink(CERT_PATH, () => { });
    console.error('✗ Download failed:', err.message);
    process.exit(1);
});
