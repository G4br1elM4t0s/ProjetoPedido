import Fastify from 'fastify';
import cors from '@fastify/cors';
import { produtosRoutes } from './routes/produtos.routes.js';
import { clientesRoutes } from './routes/clientes.routes.js';
import { pedidosRoutes } from './routes/pedidos.routes.js';

const app = Fastify({ logger: true });

await app.register(cors, { origin: true });

await app.register(produtosRoutes);
await app.register(clientesRoutes);
await app.register(pedidosRoutes);

const port = Number(process.env.PORT) || 3000;
await app.listen({ port, host: '0.0.0.0' });
console.log(`API rodando em http://localhost:${port}`);
