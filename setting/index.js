import {
  CODES_KEY,
  DECODER_URL,
  SAMPLE_CODE,
  isUsablePayload,
  parseCodes,
  serializeCodes
} from '../shared/codes.js'

const ERROR_KEY = 'draftError'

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

function addCode(props) {
  const draft = readDraft(props)

  if (!draft.label || !isUsablePayload(draft.payload)) {
    props.settingsStorage.setItem(
      ERROR_KEY,
      'Add a label and paste at least 20 characters of KHQR text.'
    )
    return
  }

  const codes = parseCodes(props.settingsStorage.getItem(CODES_KEY))
  codes.push(draft)
  writeCodes(props, codes)

  props.settingsStorage.removeItem('draftLabel')
  props.settingsStorage.removeItem('draftBank')
  props.settingsStorage.removeItem('draftPayload')
  props.settingsStorage.removeItem(ERROR_KEY)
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
}

function addDemoCode(props) {
  const codes = parseCodes(props.settingsStorage.getItem(CODES_KEY))
  codes.push(SAMPLE_CODE)
  writeCodes(props, codes)
}

AppSettingsPage({
  build(props) {
    const codes = parseCodes(props.settingsStorage.getItem(CODES_KEY))
    const error = props.settingsStorage.getItem(ERROR_KEY)

    const codeSections = codes.map((code, index) =>
      Section(
        {
          title: code.label,
          description:
            (code.bank ? code.bank + ' | ' : '') +
            code.payload.length +
            ' characters'
        },
        [
          Button({
            label: 'Move up',
            onClick: () => moveCode(props, index, -1)
          }),
          Button({
            label: 'Move down',
            onClick: () => moveCode(props, index, 1)
          }),
          Button({
            label: 'Delete',
            color: 'secondary',
            onClick: () => deleteCode(props, index)
          })
        ]
      )
    )

    const errorSection = error
      ? Section({ title: 'Check the form', description: error })
      : null

    return Section(
      {
        title: 'KHQR codes',
        description: 'Saved on this phone and synced to the watch.'
      },
      [
        ...(errorSection ? [errorSection] : []),
        ...codeSections,
        Section(
          {
            title: 'Get the code text',
            description:
              'Open the decoder page, choose a QR screenshot, copy the text, then paste it below.'
          },
          [Link({ source: DECODER_URL })]
        ),
        Section(
          {
            title: 'Add a code',
            description:
              'Use Latin letters for the label for now. Khmer labels need the image technique.'
          },
          [
            TextInput({
              label: 'Label',
              settingsKey: 'draftLabel',
              placeholder: 'ABA personal'
            }),
            TextInput({
              label: 'Bank (optional)',
              settingsKey: 'draftBank',
              placeholder: 'ABA'
            }),
            TextInput({
              label: 'KHQR payload',
              settingsKey: 'draftPayload',
              multiline: true,
              rows: 4,
              placeholder: '000201...'
            }),
            Button({
              label: 'Add code',
              color: 'primary',
              onClick: () => addCode(props)
            }),
            Button({
              label: 'Add demo code',
              onClick: () => addDemoCode(props)
            })
          ]
        )
      ]
    )
  }
})
