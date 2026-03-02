<template>
  <div>
    <PageHeader
      title="Produtos"
      subtitle="Gerencie o catálogo de produtos"
      icon="mdi-package-variant"
      icon-color="primary"
    >
      <v-btn color="primary" prepend-icon="mdi-plus" @click="openCreate">Novo Produto</v-btn>
    </PageHeader>

    <!-- Stats -->
    <v-row class="mb-4">
      <v-col cols="12" sm="4">
        <v-card color="primary" rounded="xl" variant="tonal">
          <v-card-text class="d-flex align-center gap-3">
            <v-icon size="36">mdi-package-variant-closed</v-icon>
            <div>
              <div class="text-h4 font-weight-bold">{{ items.length }}</div>
              <div class="text-caption">Total de produtos</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" sm="4">
        <v-card color="success" rounded="xl" variant="tonal">
          <v-card-text class="d-flex align-center gap-3">
            <v-icon size="36">mdi-currency-brl</v-icon>
            <div>
              <div class="text-h6 font-weight-bold">{{ avgPrice }}</div>
              <div class="text-caption">Preço médio</div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Table -->
    <v-card rounded="xl">
      <v-card-title class="pa-4 pb-0">
        <v-text-field
          v-model="search"
          prepend-inner-icon="mdi-magnify"
          placeholder="Buscar produto..."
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
        item-value="id_produto"
        class="rounded-xl"
      >
        <template #item.preco="{ item }">
          <v-chip color="success" size="small" variant="tonal">
            {{ formatCurrency(item.preco) }}
          </v-chip>
        </template>
        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn icon variant="tonal" size="small" color="primary" @click.stop="openEdit(item)">
              <v-icon size="16">mdi-pencil</v-icon>
              <v-tooltip activator="parent" location="top">Editar</v-tooltip>
            </v-btn>
            <v-btn icon variant="tonal" size="small" color="error" @click.stop="askDelete(item)">
              <v-icon size="16">mdi-delete</v-icon>
              <v-tooltip activator="parent" location="top">Excluir</v-tooltip>
            </v-btn>
          </div>
        </template>
        <template #no-data>
          <div class="d-flex flex-column align-center py-8 text-medium-emphasis">
            <v-icon size="48" class="mb-2">mdi-package-variant-closed-remove</v-icon>
            <span>Nenhum produto cadastrado</span>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <!-- Form Dialog -->
    <v-dialog v-model="dialog" max-width="520" persistent>
      <v-card rounded="xl">
        <v-card-item class="pa-6 pb-2">
          <template #prepend>
            <v-icon :color="editId ? 'primary' : 'success'" size="28">
              {{ editId ? 'mdi-pencil' : 'mdi-plus-circle' }}
            </v-icon>
          </template>
          <v-card-title class="text-h6">{{ editId ? 'Editar produto' : 'Novo produto' }}</v-card-title>
        </v-card-item>
        <v-card-text class="pa-6 pt-2">
          <v-form ref="formRef">
            <v-text-field
              v-model="form.nome"
              label="Nome do produto"
              prepend-inner-icon="mdi-tag"
              :rules="[v => !!v || 'Nome é obrigatório']"
              class="mb-3"
            />
            <v-text-field
              v-model.number="form.preco"
              label="Preço (R$)"
              prepend-inner-icon="mdi-currency-brl"
              type="number"
              step="0.01"
              min="0"
              :rules="[v => (v != null && Number(v) >= 0) || 'Preço inválido']"
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="primary" variant="flat" :loading="saving" @click="save">Salvar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-model="confirmOpen"
      title="Excluir produto"
      message="Esta ação não pode ser desfeita. Deseja realmente excluir este produto?"
      :loading="deleting"
      @confirm="doDelete"
      @cancel="confirmOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { api, type Produto } from '@/services/api'
import { useSnackbar } from '@/composables/useSnackbar'
import PageHeader from '@/components/PageHeader.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const { notify } = useSnackbar()

const items       = ref<Produto[]>([])
const search      = ref('')
const loading     = ref(false)
const saving      = ref(false)
const deleting    = ref(false)
const dialog      = ref(false)
const confirmOpen = ref(false)
const editId      = ref<number | null>(null)
const toDelete    = ref<number | null>(null)
const form        = ref({ nome: '', preco: 0 })
const formRef     = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

const headers = [
  { title: '#',     key: 'id_produto', width: 80 },
  { title: 'Nome',  key: 'nome'    },
  { title: 'Preço', key: 'preco',  width: 160 },
  { title: '',      key: 'actions', sortable: false, width: 100 },
]

const avgPrice = computed(() => {
  if (!items.value.length) return 'R$ 0,00'
  const avg = items.value.reduce((s: number, p: Produto) => s + Number(p.preco), 0) / items.value.length
  return formatCurrency(avg)
})

function formatCurrency(v: string | number) {
  return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

async function load() {
  loading.value = true
  try { items.value = await api.produtos.list() }
  catch (e: unknown) { notify(e instanceof Error ? e.message : 'Erro ao carregar', 'error') }
  finally { loading.value = false }
}

function openCreate() {
  editId.value = null
  form.value   = { nome: '', preco: 0 }
  dialog.value = true
}

function openEdit(item: Produto) {
  editId.value = item.id_produto
  form.value   = { nome: item.nome, preco: Number(item.preco) }
  dialog.value = true
}

async function save() {
  const { valid } = await formRef.value!.validate()
  if (!valid) return
  saving.value = true
  try {
    if (editId.value) {
      await api.produtos.update(editId.value, form.value)
      notify('Produto atualizado com sucesso!')
    } else {
      await api.produtos.create(form.value)
      notify('Produto criado com sucesso!')
    }
    dialog.value = false
    await load()
  } catch (e: unknown) { notify(e instanceof Error ? e.message : 'Erro ao salvar', 'error') }
  finally { saving.value = false }
}

function askDelete(item: Produto) {
  toDelete.value  = item.id_produto
  confirmOpen.value = true
}

async function doDelete() {
  if (!toDelete.value) return
  deleting.value = true
  try {
    await api.produtos.delete(toDelete.value)
    notify('Produto excluído.')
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
.gap-3 { gap: 12px; }
</style>
