const http = require('http');
const fs = require('fs').promises;

const port = process.argv[2] || 3000;

const server = http.createServer(async (req, res) => {
    if (req.method === 'POST' && req.url === '/error-handling') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            try {
                const files = JSON.parse(body);

                // Перевірка, чи це масив
                if (!Array.isArray(files)) {
                    res.writeHead(400);
                    return res.end('Запит має бути масивом');
                }

                // Читаємо файли паралельно за допомогою allSettled
                const results = await Promise.allSettled(
                    files.map(file => fs.readFile(file, 'utf8'))
                );

                const successes = [];
                const failures = [];

                results.forEach((result, index) => {
                    if (result.status === 'fulfilled') {
                        successes.push(result.value.trim());
                    } else {
                        failures.push(files[index]);
                    }
                });

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    successes,
                    failures,
                    total: files.length
                }));

            } catch (err) {
                // Якщо JSON малформед (некоректний)
                res.writeHead(400);
                res.end('Malformed JSON');
            }
        });
    } else {
        res.writeHead(404);
        res.end();
    }
});

server.listen(port);