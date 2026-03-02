<template>
  <div>
    <PageHeader
      title="Pedidos"
      subtitle="Acompanhe e gerencie os pedidos de venda"
      icon="mdi-receipt-text"
      icon-color="accent"
    >
      <v-btn color="accent" class="text-white" prepend-icon="mdi-plus" @click="openCreate">Novo Pedido</v-btn>
    </PageHeader>

    <!-- Stats -->
    <v-row class="mb-4">
      <v-col cols="6" sm="3">
        <v-card color="accent" rounded="xl" variant="tonal">
          <v-card-text class="d-flex align-center gap-3">
            <v-icon size="32">mdi-receipt-text-outline</v-icon>
            <div>
              <div class="text-h5 font-weight-bold">{{ items.length }}</div>
              <div class="text-caption">Total de pedidos</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-card rounded="xl">
      <v-card-title class="pa-4 pb-0">
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          placeholder="Buscar pedido..."
          hide-details
          density="compact"
          rounded="lg"
          style="max-width: 320px"
        />
      </v-card-title>
      <v-data-table
        :headers="headers"
        :items="items"
        :search="search"
        :loading="loading"
        item-value="id_pedido"
        class="rounded-xl"
        hover
        @click:row="(_: unknown, { item }: { item: Pedido }) => router.push(`/pedidos/${item.id_pedido}`)"
      >
        <template #item.data="{ item }">
          {{ formatDate(item.data) }}
        </template>
        <template #item.cliente_nome="{ item }">
          <div class="d-flex align-center gap-2">
            <v-avatar color="secondary" size="28">
              <span class="text-caption font-weight-bold text-white">
                {{ initials(item.cliente_nome ?? '') }}
              </span>
            </v-avatar>
            <span>{{ item.cliente_nome }}</span>
          </div>
        </template>
        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn icon variant="tonal" size="small" color="accent" @click.stop="router.push(`/pedidos/${item.id_pedido}`)">
              <v-icon size="16">mdi-eye</v-icon>
              <v-tooltip activator="parent" location="top">Ver detalhes</v-tooltip>
            </v-btn>
            <v-btn icon variant="tonal" size="small" color="error" @click.stop="askDelete(item)">
              <v-icon size="16">mdi-delete</v-icon>
              <v-tooltip activator="parent" location="top">Excluir</v-tooltip>
            </v-btn>
          </div>
        </template>
        <template #no-data>
          <div class="d-flex flex-column align-center py-8 text-medium-emphasis">
            <v-icon size="48" class="mb-2">mdi-receipt-text-remove-outline</v-icon>
            <span>Nenhum pedido encontrado</span>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Create Dialog -->
    <v-dialog v-model="dialog" max-width="640" persistent scrollable>
      <v-card rounded="xl">
        <v-card-item class="pa-6 pb-2">
          <template #prepend>
            <v-icon color="accent" size="28">mdi-receipt-text-plus</v-icon>
          </template>
          <v-card-title class="text-h6">Novo pedido</v-card-title>
        </v-card-item>
        <v-card-text class="pa-6 pt-2">
          <v-form ref="formRef">
            <v-row>
              <v-col cols="12" sm="7">
                <v-select
                  v-model="form.id_cliente"
                  :items="clientes"
                  item-title="nome"
                  item-value="id_cliente"
                  label="Cliente"
                  prepend-inner-icon="mdi-account"
                  :rules="[v => v != null || 'Selecione um cliente']"
                />
              </v-col>
              <v-col cols="12" sm="5">
                <v-text-field
                  v-model="form.data"
                  label="Data"
                  type="date"
                  prepend-inner-icon="mdi-calendar"
                />
              </v-col>
            </v-row>

            <v-divider class="my-4" />
            <div class="d-flex align-center mb-3">
              <span class="text-subtitle-2 font-weight-bold">Itens do pedido</span>
              <v-spacer />
              <v-btn size="small" variant="tonal" color="primary" prepend-icon="mdi-plus" @click="addItem">
                Adicionar item
              </v-btn>
            </div>

            <div v-if="form.itens.length === 0" class="text-center text-medium-emphasis py-4">
              <v-icon>mdi-cart-off</v-icon>
              <div class="text-caption">Nenhum item adicionado</div>
            </div>

            <v-row v-for="(item, idx) in form.itens" :key="idx" align="center" class="mb-1">
              <v-col cols="12" sm="5">
                <v-select
                  v-model="item.id_produto"
                  :items="produtos"
                  item-title="nome"
                  item-value="id_produto"
                  label="Produto"
                  density="compact"
                  hide-details
                  @update:model-value="onPickProduto(idx)"
                />
              </v-col>
              <v-col cols="4" sm="2">
                <v-text-field
                  v-model.number="item.qtde"
                  label="Qtde"
                  type="number"
                  min="1"
                  density="compact"
                  hide-details
                />
              </v-col>
              <v-col cols="5" sm="3">
                <v-text-field
                  v-model.number="item.preco"
                  label="Preço"
                  type="number"
                  step="0.01"
                  density="compact"
                  hide-details
                  prefix="R$"
                />
              </v-col>
              <v-col cols="3" sm="2" class="d-flex justify-end">
                <v-btn icon variant="text" size="small" color="error" @click="form.itens.splice(idx, 1)">
                  <v-icon size="18">mdi-close</v-icon>
                </v-btn>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-6 pt-2">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="accent" class="text-white" variant="flat" :loading="saving" @click="save">
            Criar pedido
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-model="confirmOpen"
      title="Excluir pedido"
      message="Todos os itens do pedido serão removidos. Deseja continuar?"
      :loading="deleting"
      @confirm="doDelete"
      @cancel="confirmOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api, type Pedido, type Produto, type Cliente } from '@/services/api'
import { useSnackbar } from '@/composables/useSnackbar'
import PageHeader from '@/components/PageHeader.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const { notify } = useSnackbar()
const router     = useRouter()

const items       = ref<Pedido[]>([])
const clientes    = ref<Cliente[]>([])
const produtos    = ref<Produto[]>([])
const search      = ref('')
const loading     = ref(false)
const saving      = ref(false)
const deleting    = ref(false)
const dialog      = ref(false)
const confirmOpen = ref(false)
const toDelete    = ref<number | null>(null)
const formRef     = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const form        = ref<{
  id_cliente: number | null
  data: string
  itens: { id_produto: number; qtde: number; preco: number }[]
}>({
  id_cliente: null,
  data: new Date().toISOString().slice(0, 10),
  itens: [],
})

const headers = [
  { title: '#',      key: 'id_pedido',    width: 80    },
  { title: 'Data',   key: 'data',         width: 130   },
  { title: 'Cliente',key: 'cliente_nome'               },
  { title: '',       key: 'actions', sortable: false, width: 100 },
]

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('pt-BR')
}

function initials(name: string) {
  return name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
}

async function load() {
  loading.value = true
  try { items.value = await api.pedidos.list() }
  catch (e: unknown) { notify(e instanceof Error ? e.message : 'Erro ao carregar', 'error') }
  finally { loading.value = false }
}

async function openCreate() {
  try {
    [clientes.value, produtos.value] = await Promise.all([api.clientes.list(), api.produtos.list()])
  } catch { /* silently ignore */ }
  form.value = { id_cliente: null, data: new Date().toISOString().slice(0, 10), itens: [] }
  dialog.value = true
}

function addItem() {
  const p: Produto | undefined = produtos.value[0]
  form.value.itens.push(p ? { id_produto: p.id_produto, qtde: 1, preco: Number(p.preco) } : { id_produto: 0, qtde: 1, preco: 0 })
}

function onPickProduto(idx: number) {
  const item = form.value.itens[idx]
  if (!item) return
  const p = produtos.value.find((x: Produto) => x.id_produto === item.id_produto)
  if (p) item.preco = Number(p.preco)
}

async function save() {
  const { valid } = await formRef.value!.validate()
  if (!valid || !form.value.id_cliente) return
  const itens = form.value.itens.filter(i => i.id_produto && i.qtde > 0)
  if (!itens.length) { notify('Adicione pelo menos um item ao pedido', 'error'); return }
  saving.value = true
  try {
    await api.pedidos.create({ id_cliente: form.value.id_cliente, data: form.value.data, itens })
    notify('Pedido criado com sucesso!')
    dialog.value = false
    await load()
  } catch (e: unknown) { notify(e instanceof Error ? e.message : 'Erro ao criar pedido', 'error') }
  finally { saving.value = false }
}

function askDelete(item: Pedido) {
  toDelete.value    = item.id_pedido
  confirmOpen.value = true
}

async function doDelete() {
  if (!toDelete.value) return
  deleting.value = true
  try {
    await api.pedidos.delete(toDelete.value)
    notify('Pedido excluído.')
    confirmOpen.value = false
    toDelete.value    = null
    await load()
  } catch (e: unknown) { notify(e instanceof Error ? e.message : 'Erro ao excluir', 'error') }
  finally { deleting.value = false }
}

onMounted(load)
</script>

<style scoped>
.gap-1 { gap: 4px; }
.gap-2 { gap: 8px; }
.gap-3 { gap: 12px; }
</style>
