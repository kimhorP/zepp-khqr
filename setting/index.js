import {
  CODES_KEY,
  DECODER_URL,
  SAMPLE_CODE,
  isUsablePayload,
  parseCodes,
  serializeCodes
} from '../shared/codes.js'

const FLASH_KEY = 'ui.flash'
const FLASH_TTL = 5000

const S = {
  page: {
    padding: '16px 16px 32px 16px',
    background: '#f4f4f6',
    display: 'flex',
    flexDirection: 'column'
  },
  header: {
    padding: '4px 2px 14px 2px',
    display: 'flex',
    flexDirection: 'column'
  },
  h1: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#111114',
    lineHeight: '30px'
  },
  card: {
    background: '#ffffff',
    borderRadius: '12px',
    padding: '14px',
    marginBottom: '12px',
    display: 'flex',
    flexDirection: 'column'
  },
  h2: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#111114',
    lineHeight: '22px',
    marginBottom: '4px'
  },
  body: {
    fontSize: '13px',
    color: '#5f5f66',
    lineHeight: '19px',
    marginBottom: '10px'
  },
  field: {
    marginTop: '10px',
    display: 'flex',
    flexDirection: 'column'
  },
  label: {
    fontSize: '13px',
    color: '#3a3a40',
    marginBottom: '4px'
  },
  input: {
    height: '38px',
    width: '100%',
    background: '#f7f7f9',
    color: '#111114',
    fontSize: '15px',
    borderStyle: 'solid',
    borderColor: '#dcdce2',
    borderWidth: '1px',
    borderRadius: '8px',
    padding: '0 10px',
    overflow: 'hidden'
  },
  inputMultiline: {
    height: '96px',
    width: '100%',
    background: '#f7f7f9',
    color: '#111114',
    fontSize: '14px',
    borderStyle: 'solid',
    borderColor: '#dcdce2',
    borderWidth: '1px',
    borderRadius: '8px',
    padding: '8px 10px',
    overflow: 'hidden'
  },
  primaryButton: {
    height: '42px',
    fontSize: '15px',
    fontWeight: '600',
    borderRadius: '10px',
    background: '#2f6fed',
    color: '#ffffff',
    marginTop: '16px'
  },
  secondaryButton: {
    height: '40px',
    fontSize: '14px',
    borderRadius: '10px',
    background: '#f0f0f4',
    color: '#333338',
    marginTop: '8px'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    marginTop: '6px'
  },
  codeRow: {
    display: 'flex',
    flexDirection: 'column',
    padding: '12px 0',
    borderBottom: '1px solid #ececf0'
  },
  codeRowLast: {
    display: 'flex',
    flexDirection: 'column',
    padding: '12px 0'
  },
  codeName: {
    fontSize: '15px',
    fontWeight: '600',
    color: '#111114',
    lineHeight: '20px'
  },
  codeMeta: {
    fontSize: '12px',
    color: '#8a8a91',
    lineHeight: '17px',
    marginTop: '2px'
  },
  actions: {
    display: 'flex',
    flexDirection: 'row',
    marginTop: '10px'
  },
  actionButton: {
    flex: 1,
    height: '34px',
    fontSize: '12px',
    borderRadius: '8px',
    background: '#f0f0f4',
    color: '#333338',
    marginRight: '6px'
  },
  deleteButton: {
    flex: 1,
    height: '34px',
    fontSize: '12px',
    borderRadius: '8px',
    background: '#ffe8e6',
    color: '#c62828'
  },
  link: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#2f6fed',
    padding: '6px 0'
  }
}

function readDraft(props) {
  return {
    label: String(props.settingsStorage.getItem('draftLabel') || '').trim(),
    bank: String(props.settingsStorage.getItem('draftBank') || '').trim(),
    payload: String(props.settingsStorage.getItem('draftPayload') || '').trim()
  }
}

function writeCodes(props, codes) {
  props.settingsStorage.setItem(CODES_KEY, serializeCodes(codes))
}

function flash(props, message) {
  props.settingsStorage.setItem(
    FLASH_KEY,
    JSON.stringify({ message: message, at: Date.now() })
  )
}

function readFlash(props) {
  const raw = props.settingsStorage.getItem(FLASH_KEY)
  if (!raw) return ''

  try {
    const value = JSON.parse(raw)
    if (!value || typeof value.message !== 'string') return ''
    if (Date.now() - Number(value.at) > FLASH_TTL) return ''
    return value.message
  } catch (e) {
    return ''
  }
}

function addCode(props) {
  const draft = readDraft(props)

  if (!draft.label || !isUsablePayload(draft.payload)) {
    flash(props, 'Add a label and paste at least 20 characters of KHQR text.')
    return
  }

  const codes = parseCodes(props.settingsStorage.getItem(CODES_KEY))
  codes.push(draft)
  writeCodes(props, codes)

  props.settingsStorage.removeItem('draftLabel')
  props.settingsStorage.removeItem('draftBank')
  props.settingsStorage.removeItem('draftPayload')
  flash(props, 'Code added. The watch will sync when connected.')
}

function moveCode(props, index, delta) {
  const codes = parseCodes(props.settingsStorage.getItem(CODES_KEY))
  const target = index + delta
  if (target < 0 || target >= codes.length) return

  const moved = codes.splice(index, 1)[0]
  codes.splice(target, 0, moved)
  writeCodes(props, codes)
}

function deleteCode(props, index) {
  const codes = parseCodes(props.settingsStorage.getItem(CODES_KEY))
  codes.splice(index, 1)
  writeCodes(props, codes)
  flash(props, 'Code removed.')
}

function addSampleCode(props) {
  const codes = parseCodes(props.settingsStorage.getItem(CODES_KEY))
  codes.push(SAMPLE_CODE)
  writeCodes(props, codes)
  flash(props, 'Sample code added.')
}

function codeRow(props, code, index, total) {
  const meta = [code.bank, code.payload.length + ' characters']
    .filter(Boolean)
    .join('  |  ')

  return View(
    { style: index === total - 1 ? S.codeRowLast : S.codeRow },
    [
      Text({ style: S.codeName }, code.label),
      Text({ style: S.codeMeta }, meta),
      View({ style: S.actions }, [
        Button({
          label: 'Up',
          style: S.actionButton,
          onClick: () => moveCode(props, index, -1)
        }),
        Button({
          label: 'Down',
          style: S.actionButton,
          onClick: () => moveCode(props, index, 1)
        }),
        Button({
          label: 'Delete',
          style: S.deleteButton,
          onClick: () => deleteCode(props, index)
        })
      ])
    ]
  )
}

AppSettingsPage({
  build(props) {
    const codes = parseCodes(props.settingsStorage.getItem(CODES_KEY))
    const flashMessage = readFlash(props)

    const header = View({ style: S.header }, [
      Text({ style: S.h1 }, 'My KHQR')
    ])

    const addCard = View({ style: S.card }, [
      Text({ style: S.h2 }, 'Add a code'),
      Text(
        { style: S.body },
        'Paste the KHQR text from your bank app. The label is what the watch shows above the QR.'
      ),
      View({ style: S.field }, [
        TextInput({
          label: 'Label',
          settingsKey: 'draftLabel',
          placeholder: 'ABA personal',
          labelStyle: S.label,
          subStyle: S.input
        })
      ]),
      View({ style: S.field }, [
        TextInput({
          label: 'Bank (optional)',
          settingsKey: 'draftBank',
          placeholder: 'ABA',
          labelStyle: S.label,
          subStyle: S.input
        })
      ]),
      View({ style: S.field }, [
        TextInput({
          label: 'KHQR payload',
          settingsKey: 'draftPayload',
          placeholder: '000201...',
          multiline: true,
          rows: 4,
          labelStyle: S.label,
          subStyle: S.inputMultiline
        })
      ]),
      Button({
        label: 'Add code',
        style: S.primaryButton,
        onClick: () => addCode(props)
      }),
      Button({
        label: 'Add sample code',
        style: S.secondaryButton,
        onClick: () => addSampleCode(props)
      })
    ])

    const codesCard = View({ style: S.card }, [
      Text({ style: S.h2 }, 'Your codes'),
      codes.length === 0
        ? Text(
            { style: S.body },
            'No codes yet. Add one above, or add the sample code to test the watch display.'
          )
        : View(
            { style: S.list },
            codes.map((code, index) => codeRow(props, code, index, codes.length))
          )
    ])

    const decoderCard = View({ style: S.card }, [
      Text({ style: S.h2 }, 'Get the code text'),
      Text(
        { style: S.body },
        'Open the decoder page, choose a KHQR screenshot, copy the text, then paste it above.'
      ),
      Link({ source: DECODER_URL }, [
        Text({ style: S.link }, 'Open the KHQR decoder')
      ])
    ])

    const toast = flashMessage
      ? Toast({
          message: flashMessage,
          visible: true,
          duration: 2600,
          horizontal: 'center',
          vertical: 'top',
          onClose: () => props.settingsStorage.removeItem(FLASH_KEY)
        })
      : null

    return View({ style: S.page }, [
      ...(toast ? [toast] : []),
      header,
      addCard,
      codesCard,
      decoderCard
    ])
  }
})
