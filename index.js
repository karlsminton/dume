import express from 'express';
import fs from 'fs';
import path from 'path';
const app = express();
const port = 9876;

app.get('/', (req, res) => {
    const html = fs.readFileSync(path.resolve('index.html'));
    res.set('Content-Type', 'text/html').send(html);
});

app.get('/index.js', (req, res) => {
    const js = fs.readFileSync(path.resolve('dist', 'index.js'));

    res.set('Content-Type', 'text/javascript').send(js);
});

app.listen(port, () => {
    console.log(`listening on ${port}`);
});
