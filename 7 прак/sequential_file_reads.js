const http = require('http');
const fs = require('fs').promises;

const port = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
    // Перевірка маршруту та методу
    if (req.method === 'GET' && req.url === '/sequential') {
        const start = Date.now();

        try {
            // ПОСЛІДОВНЕ читання: кожен await чекає завершення попереднього
            const a = await fs.readFile('a.txt', 'utf8');
            const b = await fs.readFile('b.txt', 'utf8');
            const c = await fs.readFile('c.txt', 'utf8');

            const elapsedMs = Date.now() - start;

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                combined: (a + b + c).replace(/\s/g, ''), // видаляємо зайві пробіли/переноси
                elapsedMs: elapsedMs
            }));
        } catch (err) {
            res.writeHead(500);
            res.end('Error reading files');
        }
    } else {
        // Обробка невідомих маршрутів (не 200 статус)
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});