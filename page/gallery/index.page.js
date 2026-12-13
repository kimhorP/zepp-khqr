import { BasePage } from '@zeppos/zml/base-page'
import { push } from '@zos/router'
import { LocalStorage } from '@zos/storage'
import {
  CODES_KEY,
  CONFIGURED_KEY,
  SAMPLE_CODE,
  parseCodes
} from '../../shared/codes.js'
import { clear, fill, tap, text } from '../../utils/ui.js'

function loadCache() {
  try {
    const storage = new LocalStorage()
    const configured = storage.getItem(CONFIGURED_KEY, false)
    if (!configured) return { codes: [SAMPLE_CODE], configured: false }
    return {
      codes: parseCodes(storage.getItem(CODES_KEY, [])),
      configured: true
    }
  } catch (e) {
    return { codes: [SAMPLE_CODE], configured: false }
  }
}

function saveCache(codes) {
  try {
    const storage = new LocalStorage()
    storage.setItem(CODES_KEY, codes)
    storage.setItem(CONFIGURED_KEY, true)
  } catch (e) {}
}

function applyRemote(state, data) {
  if (!data) return false

  if (!data.configured) {
    if (!state.codes || state.codes.length === 0) {
      state.codes = [SAMPLE_CODE]
      return true
    }
    return false
  }

  state.codes = parseCodes(data.codes)
  saveCache(state.codes)
  return true
}

Page(
  BasePage({
    state: { codes: [], built: false },
    widgets: [],

    onInit() {
      const cache = loadCache()
      this.state.codes = cache.codes
      this.refresh()
    },

    onCall(data) {
      if (!data || data.type !== 'CODES_CHANGED') return
      if (applyRemote(this.state, data)) this.render()
    },

    refresh() {
      this.request({ method: 'GET_CODES' }, { timeout: 10000 })
        .then((data) => {
          if (applyRemote(this.state, data)) this.render()
        })
        .catch(() => {})
    },

    build() {
      this.state.built = true
      this.render()
    },

    render() {
      if (!this.state.built) return
      try {
        this.draw()
      } catch (e) {
        clear(this.widgets)
        fill(0, 0, 390, 450, 0x000000)
        text('KHQR error', 0, 150, 390, 30, 16, 0xff6b6b)
        text(
          String(e && e.message ? e.message : e),
          16,
          190,
          358,
          140,
          10,
          0xffffff
        )
      }
    },

    draw() {
      clear(this.widgets)

      const codes = this.state.codes || []
      fill(0, 0, 390, 450, 0x000000)
      text('KHQR', 0, 12, 390, 32, 22, 0xffffff)
      text(
        codes.length ? codes.length + ' saved' : 'No codes yet',
        0,
        42,
        390,
        18,
        11,
        0x8a8a8a
      )

      if (!codes.length) {
        text('Open the Zepp app', 24, 160, 342, 26, 15, 0xffffff)
        text(
          'Profile > My Apps > KHQR > Settings',
          24,
          188,
          342,
          22,
          11,
          0x8a8a8a
        )
        text(
          'Add a label and paste the KHQR text.',
          24,
          214,
          342,
          40,
          11,
          0x8a8a8a
        )
        return
      }

      const visible = codes.slice(0, 5)
      const rowH = 54
      const gap = 8
      const top = 76

      visible.forEach((code, i) => {
        const y = top + i * (rowH + gap)
        this.widgets.push(fill(16, y, 358, rowH, 0x1c1c1e))
        this.widgets.push(text(code.label, 24, y + 6, 300, 24, 15, 0xffffff))
        this.widgets.push(
          text(code.bank || 'KHQR', 24, y + 30, 300, 16, 10, 0x8a8a8a)
        )
        this.widgets.push(text('>', 330, y, 32, rowH, 18, 0x8a8a8a))
        this.widgets.push(
          tap(16, y, 358, rowH, {
            clickUp: () => this.open(i)
          })
        )
      })

      if (codes.length > visible.length) {
        text('More codes in the Zepp app', 0, 400, 390, 18, 9, 0x8a8a8a)
      }
    },

    open(index) {
      push({
        url: 'page/display/index.page',
        params: { index: index }
      })
    }
  })
)
