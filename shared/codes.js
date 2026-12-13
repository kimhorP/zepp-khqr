export const CODES_KEY = 'khqr.codes'
export const CONFIGURED_KEY = 'khqr.configured'
export const DECODER_URL = 'https://kimhorp.github.io/rub-qr/'

// A structurally valid, 229 character demo payload. The account is fake and
// not payable. It is here so the watch has a realistic QR to test legibility
// before the user adds a real code on the phone.
export const SAMPLE_CODE = {
  label: 'DEMO (not payable)',
  bank: 'Demo',
  payload:
    '00020101021229460016A0000006770101110109demo@khqr020912345678952045812530311654061000005802KH5923DEMO DONOTPAY KHQR TEST6010PHNOM PENH62830114DEMO-0000-12340510DEMO-REF-10709DEMO-TERM0812DEMO PURPOSE0918DEMO CONSUMER DATA6304E016'
}

export function parseCodes(raw) {
  let value = raw
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch (e) {
      value = []
    }
  }
  if (!Array.isArray(value)) return []

  return value
    .filter((code) => code && typeof code === 'object')
    .map((code) => ({
      label: String(code.label || '').trim(),
      bank: String(code.bank || '').trim(),
      payload: String(code.payload || '').trim()
    }))
    .filter((code) => code.label && code.payload)
}

export function serializeCodes(codes) {
  return JSON.stringify(parseCodes(codes))
}

export function isUsablePayload(payload) {
  return typeof payload === 'string' && payload.trim().length >= 20
}
