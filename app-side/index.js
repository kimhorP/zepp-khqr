import { BaseSideService, settingsLib } from '@zeppos/zml/base-side'
import { CODES_KEY, parseCodes } from '../shared/codes.js'

AppSideService(
  BaseSideService({
    onInit() {},

    onRequest(req, res) {
      if (req.method === 'GET_CODES') {
        const raw = settingsLib.getItem(CODES_KEY)
        res(null, {
          codes: parseCodes(raw),
          configured: raw !== null && raw !== undefined
        })
        return
      }

      if (req.method === 'PING') {
        res(null, { ok: true })
        return
      }

      res('unknown method')
    },

    onCall() {},

    onSettingsChange({ key, newValue }) {
      if (key !== CODES_KEY) return
      try {
        this.call({
          type: 'CODES_CHANGED',
          codes: parseCodes(newValue),
          configured: true
        })
      } catch (e) {}
    },

    onRun() {},
    onDestroy() {}
  })
)
