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

import { fireEvent } from '@testing-library/react'
import * as d3 from 'd3'
import { type Cbg, MGDL_UNITS } from 'medical-domain'
import { type PlotSelection } from '../../../../models/plot-methods/plot-selection.model'
import { type Pool } from '../../../../models/plot-methods/pool.model'
import { plotCbg } from './cbg'
import { LONG_PRESS_DELAY_MS } from './cbg-touch'

describe('plotCbg', () => {
  const cbg = { id: 'cbg-5', epoch: 5 * 60000, value: 100 } as Cbg
  const pool = {
    // 1 px per minute
    xScale: () => d3.scaleTime().domain([0, 60000]).range([0, 1]),
    yScale: () => d3.scaleLinear(),
    filterDataForRender: (data: Cbg[]) => data,
    highlight: jest.fn()
  } as unknown as Pool<Cbg>

  afterEach(() => {
    jest.useRealTimers()
  })

  it('should cancel a pending long-press and remove the touch listeners when destroyed', () => {
    jest.useFakeTimers()
    document.body.innerHTML = '<div id="tidelineMain"></div>'
    const onTouch = jest.fn()
    const plot = plotCbg(pool, {
      tidelineData: { medicalData: { cbg: [cbg], confidentialModes: [] } },
      bgUnits: MGDL_UNITS,
      bgClasses: { veryLow: 54, low: 70, target: 180, high: 250 },
      onTouch
    } as unknown as Parameters<typeof plotCbg>[1])
    const poolGroup = d3.select('#tidelineMain').append('svg').append('g')
    plot(poolGroup.append('g') as unknown as PlotSelection<Cbg>)
    const touch = { touches: [{ clientX: 5, clientY: 100 }] }

    // The press works before the destruction
    fireEvent.touchStart(poolGroup.node()!, touch)
    jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)
    fireEvent.touchEnd(poolGroup.node()!, { touches: [] })
    expect(onTouch).toHaveBeenCalledTimes(1)

    fireEvent.touchStart(poolGroup.node()!, touch)
    plot.destroy!()
    jest.advanceTimersByTime(LONG_PRESS_DELAY_MS)
    fireEvent.touchEnd(poolGroup.node()!, { touches: [] })
    expect(onTouch).toHaveBeenCalledTimes(1)

    fireEvent.touchStart(poolGroup.node()!, touch)
    fireEvent.touchEnd(poolGroup.node()!, { touches: [] })
    expect(onTouch).toHaveBeenCalledTimes(1)
  })
})
