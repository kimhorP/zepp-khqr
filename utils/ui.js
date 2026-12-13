import * as hmUI from '@zos/ui'
import { px } from '@zos/utils'

function D(value) {
  return Math.round(px(value))
}

export function fill(x, y, w, h, color) {
  return hmUI.createWidget(hmUI.widget.FILL_RECT, {
    x: D(x),
    y: D(y),
    w: D(w),
    h: D(h),
    color
  })
}

export function text(value, x, y, w, h, size, color, opts) {
  const o = opts || {}
  const options = {
    x: D(x),
    y: D(y),
    w: D(w),
    h: D(h),
    text: value,
    color,
    text_size: D(size),
    align_h: o.alignH !== undefined ? o.alignH : hmUI.align.CENTER_H,
    align_v: o.alignV !== undefined ? o.alignV : hmUI.align.CENTER_V
  }
  return hmUI.createWidget(hmUI.widget.TEXT, options)
}

export function tap(x, y, w, h, handlers) {
  const o = handlers || {}
  const options = {
    x: D(x),
    y: D(y),
    w: D(w),
    h: D(h),
    src: 'tap.png'
  }
  if (o.clickDown) options.click_down = o.clickDown
  if (o.move) options.move = o.move
  if (o.clickUp) options.click_up = o.clickUp
  return hmUI.createWidget(hmUI.widget.IMG, options)
}

export function clear(widgets) {
  for (const widget of widgets) {
    try {
      hmUI.deleteWidget(widget)
    } catch (e) {}
  }
  widgets.length = 0
}
