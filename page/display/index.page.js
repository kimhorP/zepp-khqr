import { BasePage } from '@zeppos/zml/base-page'
import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'
import { replace } from '@zos/router'
import { LocalStorage } from '@zos/storage'
import {
  getAutoBrightness,
  getBrightness,
  resetPageBrightTime,
  setAutoBrightness,
  setBrightness,
  setPageBrightTime
} from '@zos/display'
import {
  CODES_KEY,
  CONFIGURED_KEY,
  SAMPLE_CODE,
  parseCodes
} from '../../shared/codes.js'
import { fill, tap, text } from '../../utils/ui.js'

function loadCodes() {
  try {
    const storage = new LocalStorage()
    const configured = storage.getItem(CONFIGURED_KEY, false)
    if (!configured) return [SAMPLE_CODE]
    const codes = parseCodes(storage.getItem(CODES_KEY, []))
    return codes.length ? codes : [SAMPLE_CODE]
  } catch (e) {
    return [SAMPLE_CODE]
  }
}

function readParams(params) {
  let p = params
  if (typeof p === 'string') {
    try {
      p = JSON.parse(p)
    } catch (e) {
      p = {}
    }
  }
  return p || {}
}

Page(
  BasePage({
    state: { code: null, index: 0 },

    onInit(params) {
      const p = readParams(params)
      const codes = loadCodes()
      const index = Math.max(
        0,
        Math.min(codes.length - 1, Number(p.index) || 0)
      )
      this.state.index = index
      this.state.code = codes[index] || SAMPLE_CODE
    },

    build() {
      const code = this.state.code || SAMPLE_CODE

      fill(0, 0, 390, 450, 0x000000)
      text(code.label, 0, 10, 390, 34, 17, 0xffffff)
      try {
        hmUI.createWidget(hmUI.widget.QRCODE, {
          content: code.payload,
          x: px(30),
          y: px(70),
          w: px(330),
          h: px(330),
          bg_x: px(10),
          bg_y: px(50),
          bg_w: px(370),
          bg_h: px(370),
          bg_radius: px(12)
        })
      } catch (e) {
        text(
          'QR render failed: ' + String(e && e.message ? e.message : e),
          20,
          180,
          350,
          90,
          11,
          0xff6b6b
        )
      }
      text('Tap to close', 0, 424, 390, 20, 10, 0x8a8a8a)
      tap(0, 0, 390, 450, {
        clickUp: () => this.close()
      })
      this.applyBrightness()
    },

    applyBrightness() {
      try {
        this._auto = getAutoBrightness()
        this._brightness = getBrightness()
        setAutoBrightness(false)
        setBrightness(100)
        setPageBrightTime({ brightTime: 120000 })
      } catch (e) {}
    },

    restoreBrightness() {
      try {
        if (this._brightness !== undefined) setBrightness(this._brightness)
        if (this._auto !== undefined) setAutoBrightness(this._auto)
        resetPageBrightTime()
      } catch (e) {}
    },

    close() {
      this.restoreBrightness()
      replace({ url: 'page/gallery/index.page' })
    },

    onDestroy() {
      this.restoreBrightness()
    }
  })
)
