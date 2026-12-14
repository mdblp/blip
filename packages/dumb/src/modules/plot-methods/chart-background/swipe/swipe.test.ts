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
import { fireEvent } from '@testing-library/react'
import { type SwipeOptions, type SwipeSelection, addSwipe, removeSwipe } from './swipe'

describe('addSwipe', () => {
  let chart: SVGGElement
  let selection: SwipeSelection
  let options: SwipeOptions

  beforeEach(() => {
    document.body.innerHTML = ''
    selection = d3.select(document.body).append('svg').append('g') as unknown as SwipeSelection
    chart = selection.node()!
    options = {
      canPan: () => true,
      getTranslation: () => 300,
      getMaxTranslation: () => 1000,
      onPanStart: jest.fn(),
      onPan: jest.fn(),
      onPanEnd: jest.fn()
    }
  })

  /**
   * @returns false if the page scroll was blocked (touchmove default prevented)
   */
  const swipe = (dx: number, dy: number, touches = [{ clientX: 200, clientY: 200 }]): boolean => {
    fireEvent.touchStart(chart, { touches })
    const isPageScrollAllowed = fireEvent.touchMove(chart, {
      touches: touches.map(({ clientX, clientY }) => ({ clientX: clientX + dx, clientY: clientY + dy }))
    })
    fireEvent.touchEnd(chart, { touches: [] })
    return isPageScrollAllowed
  }

  it('should pan the chart on a horizontal swipe and block the page scroll', () => {
    selection.call(addSwipe(options))

    expect(swipe(100, 5)).toBe(false)

    expect(options.onPanStart).toHaveBeenCalledTimes(1)
    expect(options.onPan).toHaveBeenCalledWith(400)
    expect(options.onPanEnd).toHaveBeenCalledTimes(1)
  })

  it('should clamp the translation between 0 and the max translation', () => {
    selection.call(addSwipe(options))

    swipe(-1000, 0)
    swipe(1000, 0)

    expect(options.onPan).toHaveBeenNthCalledWith(1, 0)
    expect(options.onPan).toHaveBeenNthCalledWith(2, 1000)
  })

  it('should let the page scroll on a vertical swipe, a 2 fingers swipe or when the pan is not allowed', () => {
    selection.call(addSwipe(options))
    expect(swipe(5, 100)).toBe(true)
    expect(swipe(100, 0, [{ clientX: 100, clientY: 200 }, { clientX: 300, clientY: 200 }])).toBe(true)

    selection.call(addSwipe({ ...options, canPan: () => false }))
    expect(swipe(100, 0)).toBe(true)

    expect(options.onPanStart).not.toHaveBeenCalled()
    expect(options.onPan).not.toHaveBeenCalled()
    expect(options.onPanEnd).not.toHaveBeenCalled()
  })

  it('should not pan when the browser already scrolls the page', () => {
    selection.call(addSwipe(options))

    fireEvent.touchStart(chart, { touches: [{ clientX: 200, clientY: 200 }] })
    fireEvent.touchMove(chart, { touches: [{ clientX: 300, clientY: 200 }], cancelable: false })
    fireEvent.touchMove(chart, { touches: [{ clientX: 350, clientY: 200 }] })
    fireEvent.touchEnd(chart, { touches: [] })

    expect(options.onPan).not.toHaveBeenCalled()
  })

  it('should end the pan when a second finger touches the chart', () => {
    selection.call(addSwipe(options))

    fireEvent.touchStart(chart, { touches: [{ clientX: 200, clientY: 200 }] })
    fireEvent.touchMove(chart, { touches: [{ clientX: 300, clientY: 200 }] })
    fireEvent.touchStart(chart, { touches: [{ clientX: 300, clientY: 200 }, { clientX: 100, clientY: 200 }] })
    expect(options.onPanEnd).toHaveBeenCalledTimes(1)

    expect(fireEvent.touchMove(chart, { touches: [{ clientX: 400, clientY: 200 }, { clientX: 200, clientY: 200 }] })).toBe(true)
    fireEvent.touchEnd(chart, { touches: [] })
    expect(options.onPan).toHaveBeenCalledTimes(1)
    expect(options.onPanEnd).toHaveBeenCalledTimes(1)
  })

  it('should remove the touch listeners', () => {
    selection.call(addSwipe(options))
    selection.call(removeSwipe)

    expect(swipe(100, 0)).toBe(true)
    expect(options.onPanStart).not.toHaveBeenCalled()
  })
})
