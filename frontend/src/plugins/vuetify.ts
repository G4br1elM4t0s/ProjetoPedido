import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary:   '#4F46E5',
          secondary: '#7C3AED',
          accent:    '#06B6D4',
          success:   '#10B981',
          error:     '#EF4444',
          warning:   '#F59E0B',
          surface:   '#FFFFFF',
          background:'#F8FAFC',
        },
      },
    },
  },
  defaults: {
    VBtn:       { rounded: 'lg', elevation: 0 },
    VCard:      { rounded: 'xl', elevation: 2 },
    VTextField: { variant: 'outlined', density: 'comfortable', rounded: 'lg' },
    VSelect:    { variant: 'outlined', density: 'comfortable', rounded: 'lg' },
    VDataTable: { hover: true },
  },
})
