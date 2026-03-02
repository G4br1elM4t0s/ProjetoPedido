import type { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../lib/prisma.js';

export async function list(_req: FastifyRequest, reply: FastifyReply) {
  const list = await prisma.produto.findMany({ orderBy: { id_produto: 'asc' } });
  return reply.send(list);
}

export async function getById(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return reply.status(400).send({ error: 'ID inválido' });
  const item = await prisma.produto.findUnique({ where: { id_produto: id } });
  if (!item) return reply.status(404).send({ error: 'Produto não encontrado' });
  return reply.send(item);
}

export async function create(
  req: FastifyRequest<{ Body: { nome: string; preco: number } }>,
  reply: FastifyReply
) {
  const { nome, preco } = req.body ?? {};
  if (!nome || preco == null) return reply.status(400).send({ error: 'nome e preco obrigatórios' });
  const created = await prisma.produto.create({ data: { nome, preco } });
  return reply.status(201).send(created);
}

export async function update(
  req: FastifyRequest<{ Params: { id: string }; Body: { nome?: string; preco?: number } }>,
  reply: FastifyReply
) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return reply.status(400).send({ error: 'ID inválido' });
  const { nome, preco } = req.body ?? {};
  const updated = await prisma.produto.update({ where: { id_produto: id }, data: { nome, preco } });
  return reply.send(updated);
}

export async function remove(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return reply.status(400).send({ error: 'ID inválido' });
  await prisma.produto.delete({ where: { id_produto: id } });
  return reply.status(204).send();
}
