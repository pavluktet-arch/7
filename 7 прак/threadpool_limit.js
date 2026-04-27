const http = require('http');
const crypto = require('crypto');
const util = require('util');

// Перетворюємо pbkdf2 на проміс, як радить підказка воркшопу
const pbkdf2 = util.promisify(crypto.pbkdf2);

const port = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
    // Важливо: перевіряємо і метод, і шлях
    if (req.method === 'GET' && req.url === '/threadpool-limit') {
        const start = Date.now();

        try {
            // Створюємо масив із 8 важких задач
            const tasks = Array.from({ length: 8 }, () => 
                pbkdf2('password', 'salt', 100000, 64, 'sha512')
            );

            // Чекаємо виконання всіх задач паралельно
            await Promise.all(tasks);

            const durationMs = Date.now() - start;

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                tasks: 8,
                durationMs: durationMs
            }));
        } catch (err) {
            res.writeHead(500);
            res.end();
        }
    } else {
        // Усі інші маршрути або методи — не 200 (404)
        res.writeHead(404);
        res.end();
    }
});

server.listen(port);
