const BASE = (import.meta.env.VITE_API_URL as string) ?? ''

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  })
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? `Erro ${res.status}: ${res.statusText}`)
  return data as T
}

export interface Produto   { id_produto: number; nome: string; preco: string }
export interface Cliente   { id_cliente: number; nome: string; email: string }
export interface PedidoItem {
  id_pedido_item: number
  id_pedido: number
  id_produto: number
  qtde: number
  preco: string
  produto?: Produto
}
export interface Pedido {
  id_pedido:   number
  data:        string
  id_cliente:  number
  cliente_nome?: string
  cliente?:    Cliente
  itens?:      PedidoItem[]
}

export const api = {
  produtos: {
    list:   ()                                           => request<Produto[]>('/produtos'),
    get:    (id: number)                                 => request<Produto>(`/produtos/${id}`),
    create: (b: { nome: string; preco: number })         => request<Produto>('/produtos',     { method: 'POST', body: JSON.stringify(b) }),
    update: (id: number, b: Partial<{ nome: string; preco: number }>) =>
                                                            request<Produto>(`/produtos/${id}`, { method: 'PUT',  body: JSON.stringify(b) }),
    delete: (id: number)                                 => request<void>(`/produtos/${id}`,  { method: 'DELETE' }),
  },
  clientes: {
    list:   ()                                            => request<Cliente[]>('/clientes'),
    get:    (id: number)                                  => request<Cliente>(`/clientes/${id}`),
    create: (b: { nome: string; email: string })          => request<Cliente>('/clientes',     { method: 'POST', body: JSON.stringify(b) }),
    update: (id: number, b: Partial<{ nome: string; email: string }>) =>
                                                             request<Cliente>(`/clientes/${id}`, { method: 'PUT',  body: JSON.stringify(b) }),
    delete: (id: number)                                  => request<void>(`/clientes/${id}`,  { method: 'DELETE' }),
  },
  pedidos: {
    list:   ()                                            => request<Pedido[]>('/pedidos'),
    get:    (id: number)                                  => request<Pedido>(`/pedidos/${id}`),
    create: (b: { id_cliente: number; data?: string; itens?: { id_produto: number; qtde: number; preco: number }[] }) =>
                                                             request<Pedido>('/pedidos', { method: 'POST', body: JSON.stringify(b) }),
    update: (id: number, b: Partial<{ id_cliente: number; data: string }>) =>
                                                             request<Pedido>(`/pedidos/${id}`, { method: 'PUT', body: JSON.stringify(b) }),
    delete: (id: number)                                  => request<void>(`/pedidos/${id}`, { method: 'DELETE' }),
    itens: {
      list:   (pid: number)                               => request<PedidoItem[]>(`/pedidos/${pid}/itens`),
      create: (pid: number, b: { id_produto: number; qtde: number; preco: number }) =>
                                                             request<PedidoItem>(`/pedidos/${pid}/itens`, { method: 'POST', body: JSON.stringify(b) }),
      update: (pid: number, iid: number, b: Partial<{ id_produto: number; qtde: number; preco: number }>) =>
                                                             request<PedidoItem>(`/pedidos/${pid}/itens/${iid}`, { method: 'PUT', body: JSON.stringify(b) }),
      delete: (pid: number, iid: number)                  => request<void>(`/pedidos/${pid}/itens/${iid}`, { method: 'DELETE' }),
    },
  },
}
