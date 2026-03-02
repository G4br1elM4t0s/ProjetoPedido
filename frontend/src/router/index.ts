import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/produtos' },
    { path: '/produtos', component: () => import('../views/ProdutosView.vue'), meta: { title: 'Produtos' } },
    { path: '/clientes', component: () => import('../views/ClientesView.vue'), meta: { title: 'Clientes' } },
    { path: '/pedidos', component: () => import('../views/PedidosView.vue'), meta: { title: 'Pedidos' } },
    { path: '/pedidos/:id', component: () => import('../views/PedidoDetalheView.vue'), meta: { title: 'Detalhe do Pedido' } },
  ],
})

export default router
