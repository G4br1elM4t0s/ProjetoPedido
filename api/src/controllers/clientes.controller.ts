import type { FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '../lib/prisma.js';

export async function list(_req: FastifyRequest, reply: FastifyReply) {
  const list = await prisma.cliente.findMany({ orderBy: { id_cliente: 'asc' } });
  return reply.send(list);
}

export async function getById(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return reply.status(400).send({ error: 'ID inválido' });
  const item = await prisma.cliente.findUnique({ where: { id_cliente: id } });
  if (!item) return reply.status(404).send({ error: 'Cliente não encontrado' });
  return reply.send(item);
}

export async function create(
  req: FastifyRequest<{ Body: { nome: string; email: string } }>,
  reply: FastifyReply
) {
  const { nome, email } = req.body ?? {};
  if (!nome || !email) return reply.status(400).send({ error: 'nome e email obrigatórios' });
  const created = await prisma.cliente.create({ data: { nome, email } });
  return reply.status(201).send(created);
}

export async function update(
  req: FastifyRequest<{ Params: { id: string }; Body: { nome?: string; email?: string } }>,
  reply: FastifyReply
) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return reply.status(400).send({ error: 'ID inválido' });
  const { nome, email } = req.body ?? {};
  const updated = await prisma.cliente.update({
    where: { id_cliente: id },
    data: { nome, email },
  });
  return reply.send(updated);
}

export async function remove(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return reply.status(400).send({ error: 'ID inválido' });
  await prisma.cliente.delete({ where: { id_cliente: id } });
  return reply.status(204).send();
}
