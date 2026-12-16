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

import React, { type FunctionComponent } from 'react'
import { BOLUS_LEGEND_CLASSES, BOLUS_RIDE_PATHS, type LegendEntry, LegendShape } from '../../../utils/legend/legend.util'

interface LegendIconProps {
  entry: LegendEntry
}

const ICON_SIZE = 16
// Overrides the global `svg { margin: 0 auto }` rule (tideline.less), which would center the icon in the row
const ICON_STYLE = { margin: 0, flexShrink: 0 }

export const LegendIcon: FunctionComponent<LegendIconProps> = (props) => {
  const { entry } = props

  switch (entry.shape) {
    case LegendShape.Circle:
      return (
        <svg aria-hidden="true" width={ICON_SIZE} height={ICON_SIZE} style={ICON_STYLE} viewBox="0 0 16 16">
          <circle className={entry.className} cx={8} cy={8} r={6} />
        </svg>
      )
    case LegendShape.Rect:
      return (
        <svg aria-hidden="true" width={ICON_SIZE} height={ICON_SIZE} style={ICON_STYLE} viewBox="0 0 16 16">
          <rect className={`${BOLUS_LEGEND_CLASSES} ${entry.className}`} x={2} y={2} width={12} height={12} />
        </svg>
      )
    case LegendShape.Ride:
      return (
        <svg aria-hidden="true" width={ICON_SIZE} height={ICON_SIZE} style={ICON_STYLE} viewBox="-18 -13 12 14">
          {BOLUS_RIDE_PATHS.map((path) => <path key={path} d={path} fill="white" stroke="black" strokeWidth={0.5} />)}
        </svg>
      )
  }
}
