import { createApp } from './app.js';

const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || '0.0.0.0';

const app = createApp();

app.listen(port, host, () => {
  // eslint-disable-next-line no-console
  console.log(`KUZI API listening on http://${host}:${port}`);
});
