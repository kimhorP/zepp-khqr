import { BasePage } from '@zeppos/zml/base-page'
import { push } from '@zos/router'
import { setStatusBarVisible } from '@zos/ui'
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
      // Hide the square-screen status bar so the header and row list use the
      // full height and nothing is clipped by the 64 px system bar.
      setStatusBarVisible(false)
      this.state.built = true
      this.render()
    },

    onDestroy() {
      setStatusBarVisible(true)
    },

    render() {
      if (!this.state.built) return
      try {
        this.draw()
      } catch (e) {
        clear(this.widgets)
        fill(0, 0, 390, 450, 0x000000)
        text('My KHQR error', 0, 140, 390, 36, 22, 0xff6b6b)
        text(
          String(e && e.message ? e.message : e),
          16,
          184,
          358,
          150,
          14,
          0xffffff
        )
      }
    },

    draw() {
      clear(this.widgets)

      const codes = this.state.codes || []
      fill(0, 0, 390, 450, 0x000000)
      text('My KHQR', 0, 10, 390, 38, 30, 0xffffff)
      text(
        codes.length === 0
          ? 'No codes yet'
          : codes.length === 1
            ? '1 code saved'
            : codes.length + ' codes saved',
        0,
        54,
        390,
        28,
        20,
        0xc7c7cc
      )

      if (!codes.length) {
        text('Open the Zepp app', 24, 152, 342, 30, 22, 0xffffff)
        text(
          'Profile > My Apps > My KHQR > Settings',
          24,
          190,
          342,
          28,
          18,
          0xc7c7cc
        )
        text(
          'Add a label and paste the KHQR text.',
          24,
          222,
          342,
          50,
          18,
          0xc7c7cc
        )
        return
      }

      const visible = codes.slice(0, 5)
      const rowH = 58
      const gap = 6
      const top = 90

      visible.forEach((code, i) => {
        const y = top + i * (rowH + gap)
        this.widgets.push(fill(16, y, 358, rowH, 0x1c1c1e))
        this.widgets.push(text(code.label, 24, y + 6, 290, 26, 22, 0xffffff))
        this.widgets.push(
          text(code.bank || 'KHQR', 24, y + 33, 290, 20, 17, 0xc7c7cc)
        )
        this.widgets.push(text('>', 330, y, 32, rowH, 26, 0xc7c7cc))
        this.widgets.push(
          tap(16, y, 358, rowH, {
            clickUp: () => this.open(i)
          })
        )
      })

      if (codes.length > visible.length) {
        text('More codes in the Zepp app', 0, 410, 390, 22, 16, 0xc7c7cc)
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
