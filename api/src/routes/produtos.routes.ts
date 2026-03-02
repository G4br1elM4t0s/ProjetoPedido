import type { FastifyInstance } from 'fastify';
import * as ctrl from '../controllers/produtos.controller.js';

export async function produtosRoutes(app: FastifyInstance) {
  app.get('/produtos', ctrl.list);
  app.get('/produtos/:id', ctrl.getById);
  app.post('/produtos', ctrl.create);
  app.put('/produtos/:id', ctrl.update);
  app.delete('/produtos/:id', ctrl.remove);
}
