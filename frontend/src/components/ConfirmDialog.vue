<template>
  <v-dialog v-model="visible" max-width="420" persistent>
    <v-card rounded="xl">
      <v-card-item>
        <template #prepend>
          <v-icon color="error" size="32">mdi-alert-circle-outline</v-icon>
        </template>
        <v-card-title class="text-h6">{{ title }}</v-card-title>
      </v-card-item>
      <v-card-text class="text-body-2 text-medium-emphasis">{{ message }}</v-card-text>
      <v-card-actions class="pa-4 pt-0">
        <v-spacer />
        <v-btn variant="text" rounded="lg" @click="emit('cancel')">Cancelar</v-btn>
        <v-btn color="error" variant="flat" rounded="lg" :loading="loading" @click="emit('confirm')">
          Excluir
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: boolean
  title?:     string
  message?:   string
  loading?:   boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'confirm'): void
  (e: 'cancel'):  void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})
</script>
