const http = require('http');
const fs = require('fs').promises;

const port = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
    // 7.2 вимагає обробку маршруту /parallel
    if (req.method === 'GET' && req.url === '/parallel') {
        const start = Date.now();

        try {
            // Запускаємо читання трьох файлів ПАРАЛЕЛЬНО
            const filePromises = [
                fs.readFile('a.txt', 'utf8'),
                fs.readFile('b.txt', 'utf8'),
                fs.readFile('c.txt', 'utf8')
            ];

            // Чекаємо, поки всі проміси виконаються
            const results = await Promise.all(filePromises);
            const elapsedMs = Date.now() - start;

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                // join('') об'єднує результати ("A", "B", "C") у рядок "ABC"
                combined: results.join('').replace(/\s/g, ''),
                elapsedMs: elapsedMs
            }));
        } catch (err) {
            res.writeHead(500);
            res.end('Помилка читання файлів');
        }
    } else {
        res.writeHead(404);
        res.end('Not Found');
    }
});

server.listen(port, () => {
    console.log(`Паралельний сервер запущено на порту ${port}`);
});