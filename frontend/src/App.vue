<template>
  <v-app :theme="theme">
    <!-- Sidebar / Navigation Drawer -->
    <v-navigation-drawer v-model="drawer" :rail="rail" permanent color="primary">
      <div class="d-flex align-center pa-3" :class="rail ? 'justify-center' : 'justify-space-between'">
        <v-list-item
          v-if="!rail"
          prepend-icon="mdi-storefront"
          title="Pedidos App"
          nav
          class="pa-0"
          style="min-height: auto"
        />
        <v-btn
          :icon="rail ? 'mdi-chevron-right' : 'mdi-chevron-left'"
          variant="text"
          color="white"
          @click="rail = !rail"
        />
      </div>

      <v-divider class="mb-2" />

      <v-list nav density="compact">
        <v-list-item
          v-for="item in navItems"
          :key="item.to"
          :prepend-icon="item.icon"
          :title="item.label"
          :to="item.to"
          rounded="lg"
          active-class="bg-white text-primary font-weight-bold"
        />
      </v-list>

      <template #append>
        <v-divider class="mb-2" />
        <v-list nav density="compact">
          <v-list-item
            :prepend-icon="theme === 'light' ? 'mdi-weather-night' : 'mdi-weather-sunny'"
            :title="theme === 'light' ? 'Modo escuro' : 'Modo claro'"
            rounded="lg"
            @click="toggleTheme"
          />
        </v-list>
      </template>
    </v-navigation-drawer>

    <!-- App Bar (mobile) -->
    <v-app-bar v-if="$vuetify.display.smAndDown" color="primary" elevation="0">
      <v-app-bar-nav-icon @click="drawer = !drawer" />
      <v-app-bar-title>{{ currentTitle }}</v-app-bar-title>
    </v-app-bar>

    <!-- Main content -->
    <v-main class="bg-background">
      <v-container fluid class="pa-6">
        <router-view />
      </v-container>
    </v-main>

    <!-- Global Snackbar -->
    <v-snackbar
      v-model="snackbar.state.show"
      :color="snackbar.state.color"
      location="bottom right"
      :timeout="3500"
      rounded="lg"
      elevation="4"
    >
      <v-icon class="mr-2">
        {{ snackbar.state.color === 'success' ? 'mdi-check-circle' : snackbar.state.color === 'error' ? 'mdi-alert-circle' : 'mdi-information' }}
      </v-icon>
      {{ snackbar.state.message }}
    </v-snackbar>
  </v-app>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useSnackbar } from '@/composables/useSnackbar'

const snackbar = useSnackbar()
const drawer   = ref(true)
const rail     = ref(false)
const theme    = ref<'light' | 'dark'>('light')
const route    = useRoute()

const navItems = [
  { to: '/produtos', icon: 'mdi-package-variant', label: 'Produtos' },
  { to: '/clientes', icon: 'mdi-account-group',   label: 'Clientes' },
  { to: '/pedidos',  icon: 'mdi-receipt-text',     label: 'Pedidos'  },
]

const currentTitle = computed(
  () => navItems.find(i => route.path.startsWith(i.to))?.label ?? 'Pedidos App'
)

function toggleTheme() {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
}
</script>
