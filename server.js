const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

function sendFile(res, filePath, contentType) {
    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('File Not Found: ' + filePath);
            return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(data);
    });
}

const server = http.createServer((req, res) => {
    let reqURL = req.url === "/" ? "/index.html" : req.url;
    
    const safePath = path.normalize(reqURL).replace(/^(\.\.[\/\\])+/, '');
    const filePath = path.join(__dirname, safePath);

    const ext = path.extname(filePath).toLowerCase();

    if (ext === '.html') return sendFile(res, filePath, 'text/html');
    if (ext === '.css') return sendFile(res, filePath, 'text/css');
    if (ext === '.js') return sendFile(res, filePath, 'text/javascript');

    res.writeHead(415, { 'Content-Type': 'text/plain' });
    res.end('Unsupported Media Type: ' + ext);
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});