<template>
  <div>
    <PageHeader
      title="Clientes"
      subtitle="Gerencie a base de clientes"
      icon="mdi-account-group"
      icon-color="secondary"
    >
      <v-btn color="secondary" prepend-icon="mdi-plus" @click="openCreate">Novo Cliente</v-btn>
    </PageHeader>

    <!-- Stats -->
    <v-row class="mb-4">
      <v-col cols="12" sm="4">
        <v-card color="secondary" rounded="xl" variant="tonal">
          <v-card-text class="d-flex align-center gap-3">
            <v-icon size="36">mdi-account-multiple</v-icon>
            <div>
              <div class="text-h4 font-weight-bold">{{ items.length }}</div>
              <div class="text-caption">Total de clientes</div>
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
          placeholder="Buscar cliente..."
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
        item-value="id_cliente"
        class="rounded-xl"
      >
        <template #item.email="{ item }">
          <span class="d-flex align-center gap-1">
            <v-icon size="14" color="medium-emphasis">mdi-email-outline</v-icon>
            {{ item.email }}
          </span>
        </template>
        <template #item.actions="{ item }">
          <div class="d-flex gap-1">
            <v-btn icon variant="tonal" size="small" color="secondary" @click.stop="openEdit(item)">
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
            <v-icon size="48" class="mb-2">mdi-account-off-outline</v-icon>
            <span>Nenhum cliente cadastrado</span>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="520" persistent>
      <v-card rounded="xl">
        <v-card-item class="pa-6 pb-2">
          <template #prepend>
            <v-icon :color="editId ? 'secondary' : 'success'" size="28">
              {{ editId ? 'mdi-account-edit' : 'mdi-account-plus' }}
            </v-icon>
          </template>
          <v-card-title class="text-h6">{{ editId ? 'Editar cliente' : 'Novo cliente' }}</v-card-title>
        </v-card-item>
        <v-card-text class="pa-6 pt-2">
          <v-form ref="formRef">
            <v-text-field
              v-model="form.nome"
              label="Nome completo"
              prepend-inner-icon="mdi-account"
              :rules="[v => !!v || 'Nome é obrigatório']"
              class="mb-3"
            />
            <v-text-field
              v-model="form.email"
              label="E-mail"
              prepend-inner-icon="mdi-email"
              type="email"
              :rules="[v => !!v || 'E-mail é obrigatório', v => /.+@.+/.test(v) || 'E-mail inválido']"
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="pa-6 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">Cancelar</v-btn>
          <v-btn color="secondary" variant="flat" :loading="saving" @click="save">Salvar</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <ConfirmDialog
      v-model="confirmOpen"
      title="Excluir cliente"
      message="Esta ação não pode ser desfeita. Deseja realmente excluir este cliente?"
      :loading="deleting"
      @confirm="doDelete"
      @cancel="confirmOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api, type Cliente } from '@/services/api'
import { useSnackbar } from '@/composables/useSnackbar'
import PageHeader from '@/components/PageHeader.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const { notify } = useSnackbar()

const items       = ref<Cliente[]>([])
const search      = ref('')
const loading     = ref(false)
const saving      = ref(false)
const deleting    = ref(false)
const dialog      = ref(false)
const confirmOpen = ref(false)
const editId      = ref<number | null>(null)
const toDelete    = ref<number | null>(null)
const form        = ref({ nome: '', email: '' })
const formRef     = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)

const headers = [
  { title: '#',      key: 'id_cliente', width: 80 },
  { title: 'Nome',   key: 'nome'    },
  { title: 'E-mail', key: 'email'   },
  { title: '',       key: 'actions', sortable: false, width: 100 },
]

async function load() {
  loading.value = true
  try { items.value = await api.clientes.list() }
  catch (e: unknown) { notify(e instanceof Error ? e.message : 'Erro ao carregar', 'error') }
  finally { loading.value = false }
}

function openCreate() {
  editId.value = null
  form.value   = { nome: '', email: '' }
  dialog.value = true
}

function openEdit(item: Cliente) {
  editId.value = item.id_cliente
  form.value   = { nome: item.nome, email: item.email }
  dialog.value = true
}

async function save() {
  const { valid } = await formRef.value!.validate()
  if (!valid) return
  saving.value = true
  try {
    if (editId.value) {
      await api.clientes.update(editId.value, form.value)
      notify('Cliente atualizado com sucesso!')
    } else {
      await api.clientes.create(form.value)
      notify('Cliente criado com sucesso!')
    }
    dialog.value = false
    await load()
  } catch (e: unknown) { notify(e instanceof Error ? e.message : 'Erro ao salvar', 'error') }
  finally { saving.value = false }
}

function askDelete(item: Cliente) {
  toDelete.value    = item.id_cliente
  confirmOpen.value = true
}

async function doDelete() {
  if (!toDelete.value) return
  deleting.value = true
  try {
    await api.clientes.delete(toDelete.value)
    notify('Cliente excluído.')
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
