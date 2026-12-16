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
import { type Cbg, type ConfidentialMode } from 'medical-domain'
import { SWIPE_DIRECTION_THRESHOLD_PX } from '../../chart-background/swipe/swipe'
import { type CbgTouchSelection, createCbgTouch, LONG_PRESS_DELAY_MS } from './cbg-touch'

describe('createCbgTouch', () => {
  // 1 px per minute: the CBG readings are at x = 0, 5 and 10
  const xScale = d3.scaleTime().domain([0, 60000]).range([0, 1])
  const cbgValues = [0, 5, 10].map((minutes) => ({ id: `cbg-${minutes}`, epoch: minutes * 60000, value: 100 + minutes }) as Cbg)
  let pool: SVGGElement
  let parent: HTMLElement
  let smbg: SVGCircleElement
  let onTouch: jest.Mock
  let cbgTouch: ReturnType<typeof createCbgTouch>
  let confidentialModes: ConfidentialMode[]

  beforeEach(() => {
    jest.useFakeTimers()
    document.body.innerHTML = '<div id="tidelineMain"></div>'
    parent = document.body
    const poolSelection = d3.select('#tidelineMain').append('svg').append('g')
    const plotGroup = poolSelection.append('g')
    plotGroup.selectAll('circle').data(cbgValues).join('circle').classed('d3-cbg', true)
    smbg = poolSelection.append('circle').datum({ type: 'smbg' }).node()!
    pool = poolSelection.node()!
    onTouch = jest.fn()
    confidentialModes = []
    cbgTouch = createCbgTouch({
      getPlotGroup: () => plotGroup.node()!,
      getXScale: () => xScale,
      getConfidentialModes: () => confidentialModes,
      onTouch
    })
    cbgTouch.add(poolSelection as unknown as CbgTouchSelection)
    parent.addEventListener('touchmove', parentTouchMove)
  })

  const parentTouchMove = jest.fn()

  afterEach(() => {
    parent.removeEventListener('touchmove', parentTouchMove)
    parentTouchMove.mockClear()
    jest.useRealTimers()
  })

  const touches = (clientX: number, clientY = 100) => ({ touches: [{ clientX, clientY }] })

  const touchedIds = (): string[] => onTouch.mock.calls.map(([cbg]) => cbg.id)

  it('should show the nearest reading after a long-press, and follow the finger', () => {
    fireEvent.touchStart(pool, touches(4))
    expect(onTouch).not.toHaveBeenCalled()

    jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)
    expect(touchedIds()).toEqual(['cbg-5'])

    // Same reading: no new call
    expect(fireEvent.touchMove(pool, touches(6))).toBe(false)
    fireEvent.touchMove(pool, touches(9))
    fireEvent.touchMove(pool, touches(1))
    expect(touchedIds()).toEqual(['cbg-5', 'cbg-10', 'cbg-0'])
    // The chart doesn't pan
    expect(parentTouchMove).not.toHaveBeenCalled()

    fireEvent.touchEnd(pool, { touches: [] })
    expect(onTouch).toHaveBeenCalledTimes(3)
  })

  it('should let the chart pan when the finger moves before the long-press', () => {
    fireEvent.touchStart(pool, touches(4))
    expect(fireEvent.touchMove(pool, touches(20))).toBe(true)
    jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)
    fireEvent.touchEnd(pool, { touches: [] })

    expect(onTouch).not.toHaveBeenCalled()
    expect(parentTouchMove).toHaveBeenCalled()
  })

  it.each([
    ['horizontally', touches(4 + SWIPE_DIRECTION_THRESHOLD_PX)],
    ['vertically', touches(4, 100 + SWIPE_DIRECTION_THRESHOLD_PX)]
  ])('should ignore a touch that moves %s by exactly the swipe threshold', (_direction, position) => {
    fireEvent.touchStart(pool, touches(4))
    fireEvent.touchMove(pool, position)
    jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)
    fireEvent.touchEnd(pool, { touches: [] })

    expect(onTouch).not.toHaveBeenCalled()
  })

  it('should show the nearest reading on a tap', () => {
    fireEvent.touchStart(pool, touches(8))
    fireEvent.touchEnd(pool, { touches: [] })
    jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)

    expect(touchedIds()).toEqual(['cbg-10'])
  })

  it('should show the nearest reading when the readings are not sorted by date', () => {
    const plotGroup = pool.querySelector('g')!
    d3.select(plotGroup).selectAll('circle').data([cbgValues[2], cbgValues[0], cbgValues[1]]).join('circle').classed('d3-cbg', true)

    fireEvent.touchStart(pool, touches(9))
    fireEvent.touchEnd(pool, { touches: [] })

    expect(touchedIds()).toEqual(['cbg-10'])
  })

  it('should show a reading 15 minutes away from the finger, but not further', () => {
    fireEvent.touchStart(pool, touches(26))
    fireEvent.touchEnd(pool, { touches: [] })
    expect(onTouch).not.toHaveBeenCalled()

    fireEvent.touchStart(pool, touches(25))
    fireEvent.touchEnd(pool, { touches: [] })
    expect(touchedIds()).toEqual(['cbg-10'])
  })

  it('should show nothing new while the finger slides over a gap in the readings', () => {
    fireEvent.touchStart(pool, touches(5))
    jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)
    fireEvent.touchMove(pool, touches(60))
    expect(touchedIds()).toEqual(['cbg-5'])

    fireEvent.touchMove(pool, touches(10))
    expect(touchedIds()).toEqual(['cbg-5', 'cbg-10'])
  })

  it('should ignore a tap on a SMBG reading', () => {
    fireEvent.touchStart(smbg, touches(8))
    fireEvent.touchEnd(smbg, { touches: [] })

    expect(onTouch).not.toHaveBeenCalled()
  })

  it('should ignore a long-press on a SMBG reading', () => {
    fireEvent.touchStart(smbg, touches(8))
    jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)
    fireEvent.touchMove(smbg, touches(4))
    fireEvent.touchEnd(smbg, { touches: [] })

    expect(onTouch).not.toHaveBeenCalled()
  })

  describe('with a confidential zone from x = 4 to x = 7, over the reading at x = 5', () => {
    beforeEach(() => {
      confidentialModes = [{ epoch: 4 * 60000, epochEnd: 7 * 60000 } as ConfidentialMode]
    })

    it('should ignore a tap in the zone', () => {
      fireEvent.touchStart(pool, touches(6))
      fireEvent.touchEnd(pool, { touches: [] })

      expect(onTouch).not.toHaveBeenCalled()
    })

    it('should let the chart pan after a long-press in the zone', () => {
      fireEvent.touchStart(pool, touches(6))
      jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)
      expect(fireEvent.touchMove(pool, touches(20))).toBe(true)
      fireEvent.touchEnd(pool, { touches: [] })

      expect(onTouch).not.toHaveBeenCalled()
      expect(parentTouchMove).toHaveBeenCalled()
    })

    it('should never show a reading of the zone when the finger is next to it', () => {
      fireEvent.touchStart(pool, touches(3))
      fireEvent.touchEnd(pool, { touches: [] })

      expect(touchedIds()).toEqual(['cbg-0'])
    })

    it('should show nothing new while the finger slides over the zone', () => {
      fireEvent.touchStart(pool, touches(1))
      jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)
      fireEvent.touchMove(pool, touches(5))
      fireEvent.touchMove(pool, touches(6))
      expect(touchedIds()).toEqual(['cbg-0'])

      fireEvent.touchMove(pool, touches(9))
      expect(touchedIds()).toEqual(['cbg-0', 'cbg-10'])
    })
  })

  it('should ignore a multi-touch', () => {
    fireEvent.touchStart(pool, { touches: [{ clientX: 4, clientY: 100 }, { clientX: 50, clientY: 100 }] })
    jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)
    fireEvent.touchEnd(pool, { touches: [] })

    expect(onTouch).not.toHaveBeenCalled()
  })

  it('should block the context menu only during a touch', () => {
    expect(fireEvent.contextMenu(pool)).toBe(true)
    fireEvent.touchStart(pool, touches(4))
    expect(fireEvent.contextMenu(pool)).toBe(false)
  })

  it('should remove the listeners', () => {
    cbgTouch.remove(d3.select(pool) as unknown as CbgTouchSelection)
    fireEvent.touchStart(pool, touches(4))
    fireEvent.touchEnd(pool, { touches: [] })

    expect(onTouch).not.toHaveBeenCalled()
  })
})
