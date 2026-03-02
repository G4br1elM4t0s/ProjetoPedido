<template>
  <div>
    <!-- Loading -->
    <div v-if="loading" class="d-flex justify-center align-center" style="min-height: 60vh">
      <v-progress-circular indeterminate color="accent" size="56" />
    </div>

    <template v-else-if="pedido">
      <!-- Header -->
      <div class="d-flex align-center mb-2 gap-2">
        <v-btn icon variant="tonal" color="primary" @click="router.push('/pedidos')">
          <v-icon>mdi-arrow-left</v-icon>
        </v-btn>
        <div>
          <div class="text-h5 font-weight-bold">
            Pedido <span class="text-primary">#{{ pedido.id_pedido }}</span>
          </div>
          <div class="text-body-2 text-medium-emphasis">
            {{ formatDate(pedido.data) }} &mdash; {{ pedido.cliente?.nome }}
          </div>
        </div>
      </div>

      <!-- Info Cards -->
      <v-row class="mb-4">
        <v-col cols="12" sm="4">
          <v-card rounded="xl" variant="tonal" color="accent">
            <v-card-text class="d-flex align-center gap-3">
              <v-icon size="32">mdi-account-circle</v-icon>
              <div>
                <div class="text-caption">Cliente</div>
                <div class="font-weight-bold">{{ pedido.cliente?.nome }}</div>
                <div class="text-caption text-medium-emphasis">{{ pedido.cliente?.email }}</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="6" sm="4">
          <v-card rounded="xl" variant="tonal" color="primary">
            <v-card-text class="d-flex align-center gap-3">
              <v-icon size="32">mdi-cart</v-icon>
              <div>
                <div class="text-caption">Itens</div>
                <div class="text-h5 font-weight-bold">{{ pedido.itens?.length ?? 0 }}</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
        <v-col cols="6" sm="4">
          <v-card rounded="xl" variant="tonal" color="success">
            <v-card-text class="d-flex align-center gap-3">
              <v-icon size="32">mdi-currency-brl</v-icon>
              <div>
                <div class="text-caption">Total</div>
                <div class="text-h6 font-weight-bold">{{ totalPedido }}</div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Items Table -->
      <v-card rounded="xl">
        <v-card-title class="pa-4 d-flex align-center">
          <v-icon class="mr-2" color="primary">mdi-format-list-bulleted</v-icon>
          Itens do pedido
          <v-spacer />
          <v-btn color="primary" size="small" prepend-icon="mdi-plus" @click="openAddItem">
            Adicionar item
          </v-btn>
        </v-card-title>
        <v-data-table
          :headers="headers"
          :items="pedido.itens ?? []"
          item-value="id_pedido_item"
          class="rounded-xl"
        >
          <template #item.produto="{ item }">
            <div class="d-flex align-center gap-2">
              <v-avatar color="primary" size="28" variant="tonal">
                <v-icon size="14">mdi-package-variant</v-icon>
              </v-avatar>
              {{ item.produto?.nome }}
            </div>
          </template>
          <template #item.preco="{ item }">
            <v-chip color="success" size="small" variant="tonal">
              {{ formatCurrency(item.preco) }}
            </v-chip>
          </template>
          <template #item.subtotal="{ item }">
            <span class="font-weight-medium">{{ formatCurrency(Number(item.preco) * item.qtde) }}</span>
          </template>
          <template #item.actions="{ item }">
            <div class="d-flex gap-1">
              <v-btn icon variant="tonal" size="small" color="primary" @click.stop="openEditItem(item)">
                <v-icon size="16">mdi-pencil</v-icon>
                <v-tooltip activator="parent" location="top">Editar</v-tooltip>
              </v-btn>
              <v-btn icon variant="tonal" size="small" color="error" @click.stop="askDeleteItem(item)">
                <v-icon size="16">mdi-delete</v-icon>
                <v-tooltip activator="parent" location="top">Excluir</v-tooltip>
              </v-btn>
            </div>
          </template>
          <template #no-data>
            <div class="d-flex flex-column align-center py-8 text-medium-emphasis">
              <v-icon size="48" class="mb-2">mdi-cart-off</v-icon>
              <span>Nenhum item neste pedido</span>
            </div>
          </template>
        </v-data-table>
      </v-card>
    </template>

    <!-- Item Form Dialog -->
    <v-dialog v-model="itemDialog" max-width="480" persistent>
      <v-card rounded="xl">
        <v-card-item class="pa-6 pb-2">
          <template #prepend>
            <v-icon :color="editItemId ? 'primary' : 'success'" size="28">
              {{ editItemId ? 'mdi-pencil' : 'mdi-plus-circle' }}
            </v-icon>
          </template>
          <v-card-title class="text-h6">{{ editItemId ? 'Editar item' : 'Novo item' }}</v-card-title>
        </v-card-item>
        <v-card-text class="pa-6 pt-2">
          <v-form ref="itemFormRef">
            <v-select
              v-model="itemForm.id_produto"
              :items="produtos"
              item-title="nome"
              item-value="id_produto"
              label="Produto"
              prepend-inner-icon="mdi-package-variant"
              :rules="[v => !!v || 'Selecione um produto']"
              class="mb-3"
              @update:model-value="onPickProduto"
            />
            <v-row>
              <v-col cols="5">
                <v-text-field
                  v-model.number="itemForm.qtde"
                  label="Quantidade"
                  type="number"
                  min="1"
                  :rules="[v => v > 0 || 'Mínimo 1']"
                />
              </v-col>
              <v-col cols="7">
                <v-text-field
                  v-model.number="itemForm.preco"
                  label="Preço unitário (R$)"
                  type="number"
                  step="0.01"
                  prefix="R$"
                  :rules="[v => v >= 0 || 'Preço inválido']"
                />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="itemDialog = false">Cancelar</v-btn>
          <v-btn color="primary" variant="flat" :loading="savingItem" @click="saveItem">Salvar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-model="confirmOpen"
      title="Excluir item"
      message="Deseja realmente excluir este item do pedido?"
      :loading="deletingItem"
      @confirm="doDeleteItem"
      @cancel="confirmOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { api, type Pedido, type PedidoItem, type Produto } from '@/services/api'
import { useSnackbar } from '@/composables/useSnackbar'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const { notify } = useSnackbar()
const router     = useRouter()
const route      = useRoute()
const pedidoId   = computed(() => Number(route.params.id))

const pedido      = ref<Pedido | null>(null)
const produtos    = ref<Produto[]>([])
const loading     = ref(true)
const itemDialog  = ref(false)
const confirmOpen = ref(false)
const editItemId  = ref<number | null>(null)
const toDeleteId  = ref<number | null>(null)
const savingItem  = ref(false)
const deletingItem= ref(false)
const itemForm    = ref({ id_produto: 0, qtde: 1, preco: 0 })
const itemFormRef = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

const headers = [
  { title: 'Produto',   key: 'produto'                },
  { title: 'Qtde',      key: 'qtde',    width: 80      },
  { title: 'Preço unit.',key: 'preco',  width: 140     },
  { title: 'Subtotal',  key: 'subtotal',width: 140     },
  { title: '',          key: 'actions', sortable: false, width: 100 },
]

const totalPedido = computed(() => {
  const total = (pedido.value?.itens ?? []).reduce((s: number, i: PedidoItem) => s + Number(i.preco) * i.qtde, 0)
  return formatCurrency(total)
})

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('pt-BR')
}

function formatCurrency(v: string | number) {
  return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

async function load() {
  loading.value = true
  try {
    [pedido.value, produtos.value] = await Promise.all([
      api.pedidos.get(pedidoId.value),
      api.produtos.list(),
    ])
  } catch (e: unknown) { notify(e instanceof Error ? e.message : 'Erro ao carregar', 'error') }
  finally { loading.value = false }
}

function onPickProduto() {
  const p = produtos.value.find((x: Produto) => x.id_produto === itemForm.value.id_produto)
  if (p) itemForm.value.preco = Number(p.preco)
}

function openAddItem() {
  editItemId.value = null
  const p = produtos.value[0]
  itemForm.value = p ? { id_produto: p.id_produto, qtde: 1, preco: Number(p.preco) } : { id_produto: 0, qtde: 1, preco: 0 }
  itemDialog.value = true
}

function openEditItem(item: PedidoItem) {
  editItemId.value = item.id_pedido_item
  itemForm.value   = { id_produto: item.id_produto, qtde: item.qtde, preco: Number(item.preco) }
  itemDialog.value = true
}

async function saveItem() {
  const { valid } = await itemFormRef.value!.validate()
  if (!valid) return
  savingItem.value = true
  try {
    if (editItemId.value) {
      await api.pedidos.itens.update(pedidoId.value, editItemId.value, itemForm.value)
      notify('Item atualizado!')
    } else {
      await api.pedidos.itens.create(pedidoId.value, itemForm.value)
      notify('Item adicionado!')
    }
    itemDialog.value = false
    await load()
  } catch (e: unknown) { notify(e instanceof Error ? e.message : 'Erro ao salvar item', 'error') }
  finally { savingItem.value = false }
}

function askDeleteItem(item: PedidoItem) {
  toDeleteId.value  = item.id_pedido_item
  confirmOpen.value = true
}

async function doDeleteItem() {
  if (!toDeleteId.value) return
  deletingItem.value = true
  try {
    await api.pedidos.itens.delete(pedidoId.value, toDeleteId.value)
    notify('Item excluído.')
    confirmOpen.value = false
    toDeleteId.value  = null
    await load()
  } catch (e: unknown) { notify(e instanceof Error ? e.message : 'Erro ao excluir', 'error') }
  finally { deletingItem.value = false }
}

onMounted(load)
</script>

<style scoped>
.gap-1 { gap: 4px; }
.gap-2 { gap: 8px; }
.gap-3 { gap: 12px; }
</style>
