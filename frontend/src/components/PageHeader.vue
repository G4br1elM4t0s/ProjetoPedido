<template>
  <div class="d-flex align-center mb-6 flex-wrap gap-3">
    <div>
      <div class="d-flex align-center gap-2">
        <v-icon v-if="icon" :color="iconColor" size="28">{{ icon }}</v-icon>
        <span class="text-h5 font-weight-bold">{{ title }}</span>
      </div>
      <span v-if="subtitle" class="text-body-2 text-medium-emphasis">{{ subtitle }}</span>
    </div>
    <v-spacer />
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title:      string
  subtitle?:  string
  icon?:      string
  iconColor?: string
}>()
</script>

<style scoped>
.gap-2 { gap: 8px; }
.gap-3 { gap: 12px; }
</style>
