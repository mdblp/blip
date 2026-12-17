/*
 * Copyright (c) 2026, Diabeloop
 *
 * All rights reserved.
 *
 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions are met:
 *
 * 1. Redistributions of source code must retain the above copyright notice, this
 *    list of conditions and the following disclaimer.
 *
 * 2. Redistributions in binary form must reproduce the above copyright notice,
 *    this list of conditions and the following disclaimer in the documentation
 *    and/or other materials provided with the distribution.
 *
 * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
 * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
 * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
 * DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
 * FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
 * DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
 * SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
 * CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
 * OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
 * OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

import * as d3 from 'd3'
import { type Cbg, type ConfidentialMode } from 'medical-domain'

import { CSS_CLASSES } from '../../../../models/constants/plot.constants'
import { getTooltipContainer } from '../../../../utils/daily-chart/daily-chart.util'
import { SWIPE_DIRECTION_THRESHOLD_PX } from '../../chart-background/swipe/swipe'

/** Duration (in ms) a finger stays still on the BG area before the scrub starts */
export const LONG_PRESS_DELAY_MS = 300
/** A reading further from the finger is not shown, e.g. when there is a gap in the CBG data */
const MAX_CBG_DISTANCE_MS = 15 * 60 * 1000

/**
 * @param cbg - The CBG reading the nearest to the finger
 * @param pointRect - The CBG circle, relative to the daily view
 * @param poolRect - The BG pool, relative to the daily view
 */
export type OnCbgTouchFunction = (cbg: Cbg, pointRect: DOMRect, poolRect: DOMRect) => void

export interface CbgTouchOptions {
  /** The (panned) group holding the CBG circles */
  getPlotGroup: () => SVGGElement
  getXScale: () => d3.ScaleTime<number, number>
  /** The zones where no reading must be shown */
  getConfidentialModes: () => ConfidentialMode[]
  onTouch: OnCbgTouchFunction
}

export type CbgTouchSelection = d3.Selection<SVGGElement, unknown, d3.BaseType, unknown>

interface CbgTouchListeners {
  add: (selection: CbgTouchSelection) => void
  /** Also cancels the touch in progress, so a pending long-press shows nothing */
  remove: (selection: CbgTouchSelection) => void
}

interface TouchPosition {
  clientX: number
  clientY: number
}

interface CbgTouch {
  start: TouchPosition
  position: TouchPosition
  timer: ReturnType<typeof setTimeout> | null
  isScrubbing: boolean
  cbgId: string | null
}

const isSmbgTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof Element)) {
    return false
  }
  const datum = d3.select(target).datum() as { type?: string } | undefined
  return datum?.type === 'smbg'
}

/**
 * Touch on the BG area: a long-press then a slide shows the CBG reading the nearest to the finger,
 * a tap shows the nearest reading once. A quick swipe is left to the chart pan (see addSwipe).
 *
 * @param options - The CBG plot group, scale and confidential zones getters, and the callback receiving the nearest reading
 * @returns The functions that add and remove the touch listeners when called with the BG pool group
 *
 * @example
 * ```typescript
 * const cbgTouch = createCbgTouch({ getPlotGroup, getXScale, getConfidentialModes, onTouch })
 * poolGroup.call(cbgTouch.add)
 * poolGroup.call(cbgTouch.remove)
 * ```
 */
export const createCbgTouch = (options: CbgTouchOptions): CbgTouchListeners => {
  const { getPlotGroup, getXScale, getConfidentialModes, onTouch } = options
  /** The touch in progress on the BG area */
  let gesture: CbgTouch | null = null

  const getEpoch = (position: TouchPosition): number => {
    const [x] = d3.pointer(position, getPlotGroup())
    return getXScale().invert(x).valueOf()
  }

  const isConfidential = (epoch: number): boolean => {
    return getConfidentialModes().some((zone: ConfidentialMode) => epoch >= zone.epoch && epoch <= zone.epochEnd)
  }

  const showNearestCbg = (position: TouchPosition): void => {
    const plotGroup = getPlotGroup()
    const epoch = getEpoch(position)
    const circles = d3.select(plotGroup)
      .selectAll<SVGCircleElement, Cbg>(`circle.${CSS_CLASSES.CBG}`)
      .filter((d: Cbg) => Math.abs(d.epoch - epoch) <= MAX_CBG_DISTANCE_MS && !isConfidential(d.epoch))
    const cbgValues = circles.data()
    if (cbgValues.length === 0 || gesture === null || isConfidential(epoch)) {
      return
    }
    // The CBG data are not sorted by date (older data are appended when navigating): no bisect
    const cbg = d3.least(cbgValues, (d: Cbg) => Math.abs(d.epoch - epoch))!
    if (cbg.id === gesture.cbgId) {
      return
    }
    gesture.cbgId = cbg.id
    const circle = circles.filter((d: Cbg) => d.id === cbg.id).node()!
    onTouch(cbg, getTooltipContainer(circle), getTooltipContainer(plotGroup.parentNode as SVGGElement))
  }

  const cancel = (): void => {
    if (gesture?.timer) {
      clearTimeout(gesture.timer)
    }
    gesture = null
  }

  const onTouchStart = (event: TouchEvent): void => {
    cancel()
    // A touch on a SMBG reading opens its own drawer
    if (event.touches.length !== 1 || isSmbgTarget(event.target)) {
      return
    }
    const { clientX, clientY } = event.touches[0]
    if (isConfidential(getEpoch({ clientX, clientY }))) {
      return
    }
    const touch: CbgTouch = {
      start: { clientX, clientY },
      position: { clientX, clientY },
      timer: null,
      isScrubbing: false,
      cbgId: null
    }
    touch.timer = setTimeout(() => {
      touch.timer = null
      touch.isScrubbing = true
      showNearestCbg(touch.position)
    }, LONG_PRESS_DELAY_MS)
    gesture = touch
  }

  const onTouchMove = (event: TouchEvent): void => {
    if (gesture === null) {
      return
    }
    if (event.touches.length !== 1) {
      cancel()
      return
    }
    const { clientX, clientY } = event.touches[0]
    gesture.position = { clientX, clientY }
    if (gesture.isScrubbing) {
      // Neither pan the chart (addSwipe listens on an ancestor) nor scroll the page
      event.preventDefault()
      event.stopPropagation()
      showNearestCbg(gesture.position)
      return
    }
    const hasMoved = Math.abs(clientX - gesture.start.clientX) >= SWIPE_DIRECTION_THRESHOLD_PX ||
      Math.abs(clientY - gesture.start.clientY) >= SWIPE_DIRECTION_THRESHOLD_PX
    if (hasMoved) {
      // A swipe: let the chart pan or the page scroll
      cancel()
    }
  }

  const onTouchEnd = (): void => {
    if (gesture !== null && !gesture.isScrubbing) {
      showNearestCbg(gesture.position)
    }
    cancel()
  }

  const onContextMenu = (event: Event): void => {
    // The long-press must not open the browser context menu
    if (gesture !== null) {
      event.preventDefault()
    }
  }

  const add = (selection: CbgTouchSelection): void => {
    selection
      .style('user-select', 'none')
      .style('-webkit-user-select', 'none')
      .on('touchstart.cbgTouch', onTouchStart)
      .on('touchmove.cbgTouch', onTouchMove, { passive: false })
      .on('touchend.cbgTouch', onTouchEnd)
      .on('touchcancel.cbgTouch', cancel)
      .on('contextmenu.cbgTouch', onContextMenu)
  }

  const remove = (selection: CbgTouchSelection): void => {
    cancel()
    selection.on('.cbgTouch', null)
  }

  return { add, remove }
}
