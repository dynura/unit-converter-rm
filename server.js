const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

// Length Conversion Matrices (Normalized to Base Unit: Meter)
const LENGTH_RATIOS = {
    mm: 0.001, cm: 0.01, m: 1.0, km: 1000.0,
    inch: 0.0254, foot: 0.3048, yard: 0.9144, mile: 1609.344
};

// Weight Conversion Matrices (Normalized to Base Unit: Gram)
const WEIGHT_RATIOS = {
    mg: 0.001, g: 1.0, kg: 1000.0,
    oz: 28.349523125, lb: 453.59237
};

function convertTemperature(value, fromUnit, toUnit) {
    let celsius;
    if (fromUnit === 'c') celsius = value;
    else if (fromUnit === 'f') celsius = (value - 32) * 5 / 9;
    else if (fromUnit === 'k') celsius = value - 273.15;
    else return null;

    if (toUnit === 'c') return celsius;
    else if (toUnit === 'f') return (celsius * 9 / 5) + 32;
    else if (toUnit === 'k') return celsius + 273.15;
    return null;
}

function handleConversion(req, res) {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
        try {
            const data = JSON.parse(body);
            const { category, fromUnit, toUnit } = data;
            const value = parseFloat(data.value);

            if (isNaN(value)) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Invalid numeric value' }));
            }

            let result = null;
            if (category === 'temperature') {
                result = convertTemperature(value, fromUnit, toUnit);
            } else if (category === 'length') {
                if (LENGTH_RATIOS[fromUnit] && LENGTH_RATIOS[toUnit]) {
                    result = (value * LENGTH_RATIOS[fromUnit]) / LENGTH_RATIOS[toUnit];
                }
            } else if (category === 'weight') {
                if (WEIGHT_RATIOS[fromUnit] && WEIGHT_RATIOS[toUnit]) {
                    result = (value * WEIGHT_RATIOS[fromUnit]) / WEIGHT_RATIOS[toUnit];
                }
            } else if (ext === '.css') {
                contentType = 'text/css';
            }

            if (result === null) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Invalid units provided' }));
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ result: Number(result.toFixed(4)) }));
        } catch (err) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Bad request payload' }));
        }
    });
}

const server = http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/convert') {
        return handleConversion(req, res);
    }

    // Serve Static UI Assets
    let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
    const ext = path.extname(filePath);
    let contentType = 'text/html';

    if (ext === '.css') contentType = 'text/css';
    else if (ext === '.js') contentType = 'application/javascript';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        }
    });
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});