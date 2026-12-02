import 'dotenv/config';
import { createBackendApp } from './app.ts';

const port = Number(process.env.PORT || 5000);
const app = createBackendApp({ enableCors: true });

app.listen(port, () => {
  console.log(`CyberShield MVC Backend running on http://localhost:${port}`);
});
