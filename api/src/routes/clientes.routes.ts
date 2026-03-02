import type { FastifyInstance } from 'fastify';
import * as ctrl from '../controllers/clientes.controller.js';

export async function clientesRoutes(app: FastifyInstance) {
  app.get('/clientes', ctrl.list);
  app.get('/clientes/:id', ctrl.getById);
  app.post('/clientes', ctrl.create);
  app.put('/clientes/:id', ctrl.update);
  app.delete('/clientes/:id', ctrl.remove);
}
