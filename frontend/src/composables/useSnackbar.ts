import { reactive } from 'vue'

const state = reactive({
  show:    false,
  message: '',
  color:   'success' as 'success' | 'error' | 'info',
})

export function useSnackbar() {
  function notify(message: string, color: 'success' | 'error' | 'info' = 'success') {
    state.message = message
    state.color   = color
    state.show    = true
  }

  return { state, notify }
}
