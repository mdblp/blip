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

import type * as d3 from 'd3'

import { SwipeDirection } from '../../../../models/enums/swipe-direction.enum'

/** Distance (in px) a finger moves before the swipe direction is locked */
export const SWIPE_DIRECTION_THRESHOLD_PX = 5

interface Swipe {
  startX: number
  startY: number
  startTranslation: number
  direction: SwipeDirection
}

export interface SwipeOptions {
  /** A swipe can't start while this returns false */
  canPan: () => boolean
  /** Translation of the chart when the swipe starts */
  getTranslation: () => number
  /** The translation is clamped between 0 and this value */
  getMaxTranslation: () => number
  onPanStart: () => void
  onPan: (translation: number) => void
  onPanEnd: () => void
}

export type SwipeSelection = d3.Selection<SVGGElement, unknown, d3.BaseType, unknown>

/**
 * @param dx Horizontal distance since the start of the swipe
 * @param dy Vertical distance since the start of the swipe
 * @returns Undetermined until the finger moved enough
 */
const getSwipeDirection = (dx: number, dy: number): SwipeDirection => {
  if (Math.abs(dx) < SWIPE_DIRECTION_THRESHOLD_PX && Math.abs(dy) < SWIPE_DIRECTION_THRESHOLD_PX) {
    return SwipeDirection.Undetermined
  }
  return Math.abs(dx) > Math.abs(dy) ? SwipeDirection.Horizontal : SwipeDirection.Vertical
}

/**
 * Touch on the chart: a horizontal swipe pans the chart, a vertical swipe lets the page scroll
 *
 * The chart SVG must have the `touch-action: pan-y` style, so the browser only scrolls the page vertically.
 *
 * @param options - The translation getters and the pan callbacks
 * @returns A function that adds the touch listeners when called with a D3 selection
 *
 * @example
 * ```typescript
 * chartGroup.call(addSwipe({ canPan, getTranslation, getMaxTranslation, onPanStart, onPan, onPanEnd }))
 * chartGroup.call(removeSwipe)
 * ```
 */
export const addSwipe = (options: SwipeOptions): ((selection: SwipeSelection) => void) => {
  const { canPan, getTranslation, getMaxTranslation, onPanStart, onPan, onPanEnd } = options
  /** The swipe in progress on the chart */
  let swipe: Swipe | null = null

  const onSwipeStart = (event: TouchEvent): void => {
    if (swipe !== null && swipe.direction === SwipeDirection.Horizontal) {
      // Another finger touched the chart during the pan: end the pan
      onPanEnd()
    }
    const isPanAllowed = event.touches.length === 1 && canPan()
    if (!isPanAllowed) {
      swipe = null
      return
    }
    const touch = event.touches[0]
    swipe = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTranslation: getTranslation(),
      direction: SwipeDirection.Undetermined
    }
  }

  const onSwipeEnd = (): void => {
    if (swipe !== null && swipe.direction === SwipeDirection.Horizontal) {
      onPanEnd()
    }
    swipe = null
  }

  const onSwipeMove = (event: TouchEvent): void => {
    if (swipe === null || swipe.direction === SwipeDirection.Vertical) {
      return // Let the browser scroll the page
    }
    if (event.touches.length > 1) {
      // Another finger touched the screen outside the chart: its touchstart never reached onSwipeStart
      onSwipeEnd()
      return
    }
    const touch = event.touches[0]
    const dx = touch.clientX - swipe.startX
    const dy = touch.clientY - swipe.startY

    if (swipe.direction === SwipeDirection.Undetermined) {
      swipe.direction = getSwipeDirection(dx, dy)
      if (swipe.direction === SwipeDirection.Horizontal && !event.cancelable) {
        // The browser already scrolls the page: the chart can't pan
        swipe.direction = SwipeDirection.Vertical
      }
      if (swipe.direction !== SwipeDirection.Horizontal) {
        return
      }
      onPanStart()
    }

    event.preventDefault() // Block the page scroll while panning
    // Stop at the ends of the data: the date of the view is computed from the unclamped translation
    const translation = Math.min(Math.max(swipe.startTranslation + dx, 0), getMaxTranslation())
    onPan(translation)
  }

  return (selection: SwipeSelection): void => {
    selection
      .on('touchstart.swipe', onSwipeStart)
      .on('touchmove.swipe', onSwipeMove, { passive: false })
      .on('touchend.swipe touchcancel.swipe', onSwipeEnd)
  }
}

/** Remove the touch listeners added by addSwipe */
export const removeSwipe = (selection: SwipeSelection): void => {
  selection.on('.swipe', null)
}
