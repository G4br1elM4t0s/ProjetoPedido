import type { FastifyInstance } from 'fastify';
import * as ctrl from '../controllers/pedidos.controller.js';

export async function pedidosRoutes(app: FastifyInstance) {
  app.get('/pedidos', ctrl.list);
  app.get('/pedidos/:id', ctrl.getById);
  app.post('/pedidos', ctrl.create);
  app.put('/pedidos/:id', ctrl.update);
  app.delete('/pedidos/:id', ctrl.remove);
  app.get('/pedidos/:id/itens', ctrl.listItens);
  app.post('/pedidos/:id/itens', ctrl.createItem);
  app.put('/pedidos/:id/itens/:itemId', ctrl.updateItem);
  app.delete('/pedidos/:id/itens/:itemId', ctrl.removeItem);
}
