import type { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../lib/prisma.js';

export async function list(_req: FastifyRequest, reply: FastifyReply) {
  const list = await prisma.pedido.findMany({
    orderBy: { id_pedido: 'desc' },
    include: { cliente: { select: { nome: true } } },
  });
  return reply.send(
    list.map((p) => ({
      id_pedido: p.id_pedido,
      data: p.data,
      id_cliente: p.id_cliente,
      cliente_nome: p.cliente.nome,
    }))
  );
}

export async function getById(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return reply.status(400).send({ error: 'ID inválido' });
  const item = await prisma.pedido.findUnique({
    where: { id_pedido: id },
    include: { cliente: true, itens: { include: { produto: true } } },
  });
  if (!item) return reply.status(404).send({ error: 'Pedido não encontrado' });
  return reply.send(item);
}

export async function create(
  req: FastifyRequest<{
    Body: { id_cliente: number; data: string; itens?: Array<{ id_produto: number; qtde: number; preco: number }> };
  }>,
  reply: FastifyReply
) {
  const { id_cliente, data, itens = [] } = req.body ?? {};
  if (id_cliente == null) return reply.status(400).send({ error: 'id_cliente obrigatório' });
  for (const i of itens) {
    if (!i.id_produto || i.qtde == null || i.qtde < 1 || i.preco == null) {
      return reply.status(400).send({ error: 'Cada item deve ter id_produto, qtde > 0 e preco' });
    }
  }
  const dataPedido = data ? new Date(data) : new Date();
  const created = await prisma.$transaction(async (tx) => {
    const pedido = await tx.pedido.create({
      data: { id_cliente, data: dataPedido },
    });
    if (itens.length) {
      await tx.pedidoItem.createMany({
        data: itens.map((i) => ({
          id_pedido: pedido.id_pedido,
          id_produto: i.id_produto,
          qtde: i.qtde,
          preco: i.preco,
        })),
      });
    }
    return tx.pedido.findUnique({
      where: { id_pedido: pedido.id_pedido },
      include: { cliente: true, itens: { include: { produto: true } } },
    });
  });
  return reply.status(201).send(created);
}

export async function update(
  req: FastifyRequest<{
    Params: { id: string };
    Body: { id_cliente?: number; data?: string };
  }>,
  reply: FastifyReply
) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return reply.status(400).send({ error: 'ID inválido' });
  const { id_cliente, data } = req.body ?? {};
  const updated = await prisma.pedido.update({
    where: { id_pedido: id },
    data: { id_cliente, data: data ? new Date(data) : undefined },
  });
  return reply.send(updated);
}

export async function remove(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return reply.status(400).send({ error: 'ID inválido' });
  await prisma.pedido.delete({ where: { id_pedido: id } });
  return reply.status(204).send();
}

// --- Itens do pedido (sub-recurso)
export async function listItens(
  req: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return reply.status(400).send({ error: 'ID inválido' });
  const itens = await prisma.pedidoItem.findMany({
    where: { id_pedido: id },
    include: { produto: true },
  });
  return reply.send(itens);
}

export async function createItem(
  req: FastifyRequest<{
    Params: { id: string };
    Body: { id_produto: number; qtde: number; preco: number };
  }>,
  reply: FastifyReply
) {
  const idPedido = Number(req.params.id);
  if (Number.isNaN(idPedido)) return reply.status(400).send({ error: 'ID do pedido inválido' });
  const { id_produto, qtde, preco } = req.body ?? {};
  if (!id_produto || qtde == null || qtde < 1 || preco == null) {
    return reply.status(400).send({ error: 'id_produto, qtde > 0 e preco obrigatórios' });
  }
  const created = await prisma.pedidoItem.create({
    data: { id_pedido: idPedido, id_produto, qtde, preco },
    include: { produto: true },
  });
  return reply.status(201).send(created);
}

export async function updateItem(
  req: FastifyRequest<{
    Params: { id: string; itemId: string };
    Body: { id_produto?: number; qtde?: number; preco?: number };
  }>,
  reply: FastifyReply
) {
  const idPedido = Number(req.params.id);
  const itemId = Number(req.params.itemId);
  if (Number.isNaN(idPedido) || Number.isNaN(itemId)) {
    return reply.status(400).send({ error: 'IDs inválidos' });
  }
  const item = await prisma.pedidoItem.findFirst({
    where: { id_pedido_item: itemId, id_pedido: idPedido },
  });
  if (!item) return reply.status(404).send({ error: 'Item não encontrado' });
  const body = req.body ?? {};
  const updated = await prisma.pedidoItem.update({
    where: { id_pedido_item: itemId },
    data: body,
    include: { produto: true },
  });
  return reply.send(updated);
}

export async function removeItem(
  req: FastifyRequest<{ Params: { id: string; itemId: string } }>,
  reply: FastifyReply
) {
  const idPedido = Number(req.params.id);
  const itemId = Number(req.params.itemId);
  if (Number.isNaN(itemId)) return reply.status(400).send({ error: 'ID do item inválido' });
  const item = await prisma.pedidoItem.findFirst({
    where: { id_pedido_item: itemId, id_pedido: idPedido },
  });
  if (!item) return reply.status(404).send({ error: 'Item não encontrado' });
  await prisma.pedidoItem.delete({ where: { id_pedido_item: itemId } });
  return reply.status(204).send();
}
