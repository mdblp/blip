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

import Box from '@mui/material/Box'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import Tooltip from '@mui/material/Tooltip'
import { type Instance } from '@popperjs/core'
import { BgClass, type Cbg, ClassificationType, type TimePrefs } from 'medical-domain'
import React, { type FunctionComponent, useEffect, useRef } from 'react'
import { type BgPrefs } from '../../../models/blood-glucose.model'
import { convertBgClassesToBgBounds, getBgClass } from '../../../utils/blood-glucose/blood-glucose.util'
import { formatBgValue } from '../../../utils/format/format.util'
import { formatNumberForLang } from '../../stats/stats.util'
import { computeDateValue, getDateTitleForBaseDatum } from '../../../utils/tooltip/tooltip.util'

const CIRCLE_SIZE_PX = 12
/** Space between the BG area and the label, to keep the label away from the chart title and legend */
const LABEL_GAP_PX = 16

/** Darker shade of the reading color, as for a hovered reading on desktop */
const getCircleColor = (bgClass: BgClass): string => {
  switch (bgClass) {
    case BgClass.Low:
    case BgClass.VeryLow:
      return 'var(--bg-low-focus)'
    case BgClass.High:
    case BgClass.VeryHigh:
      return 'var(--bg-high-focus)'
    case BgClass.Target:
    default:
      return 'var(--bg-target-focus)'
  }
}

/** Light shade of the reading color, used as the label background */
const getLabelBackgroundColor = (bgClass: BgClass): string => {
  switch (bgClass) {
    case BgClass.Low:
    case BgClass.VeryLow:
      return 'var(--error-color-10)'
    case BgClass.High:
    case BgClass.VeryHigh:
      return 'var(--warning-color-10)'
    case BgClass.Target:
    default:
      return 'var(--info-color-10)'
  }
}

interface CbgTouchTooltipProps {
  datum: Cbg
  bgPrefs: BgPrefs
  timePrefs: TimePrefs
  /** The CBG circle, relative to the daily view */
  pointRect: DOMRect
  /** The BG pool, relative to the daily view */
  poolRect: DOMRect
  onClose: () => void
}

export const CbgTouchTooltip: FunctionComponent<CbgTouchTooltipProps> = (props) => {
  const { datum, bgPrefs, timePrefs, pointRect, poolRect, onClose } = props
  const popperRef = useRef<Instance>(null)

  const x = pointRect.left + pointRect.width / 2
  const y = pointRect.top + pointRect.height / 2
  const time = computeDateValue(getDateTitleForBaseDatum(datum, timePrefs))
  const bgClass = getBgClass(convertBgClassesToBgBounds(bgPrefs.bgClasses, bgPrefs.bgUnits), datum.value, ClassificationType.FiveWay)
  const backgroundColor = getLabelBackgroundColor(bgClass)

  useEffect(() => {
    // The label follows the cursor while the finger slides
    void popperRef.current?.update()
  }, [x])

  return (
    <ClickAwayListener onClickAway={onClose} mouseEvent={false} touchEvent="onTouchStart">
      <Box data-testid="cbg-touch-tooltip" sx={{ pointerEvents: 'none' }}>
        <Tooltip
          open
          arrow
          placement="top"
          disableHoverListener
          disableFocusListener
          disableTouchListener
          disableInteractive
          title={
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
              <span>
                <Box component="span" data-testid="cbg-touch-tooltip-value" sx={{ fontSize: '1.125rem', fontWeight: 500 }}>
                  {formatNumberForLang(formatBgValue(datum.value, bgPrefs.bgUnits))}
                </Box>
                <Box component="span" data-testid="cbg-touch-tooltip-unit" sx={{ marginLeft: 0.5, color: 'text.secondary', fontSize: '0.75rem' }}>
                  {bgPrefs.bgUnits}
                </Box>
              </span>
              <Box component="span" data-testid="cbg-touch-tooltip-time" sx={{ fontSize: '1rem' }}>{time}</Box>
            </Box>
          }
          slotProps={{
            popper: {
              popperRef,
              disablePortal: true,
              modifiers: [{ name: 'offset', options: { offset: [0, LABEL_GAP_PX] } }]
            },
            tooltip: {
              sx: {
                backgroundColor,
                color: 'text.primary',
                borderRadius: 6,
                // drop-shadow instead of box-shadow, to follow the outline of the box and its arrow
                filter: 'drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.14)) drop-shadow(0px 1px 5px rgba(0, 0, 0, 0.12))',
                paddingX: 2,
                paddingY: 1,
                maxWidth: 'none'
              }
            },
            arrow: { sx: { color: backgroundColor } }
          }}
        >
          {/* Spans the BG area: the label is above it, so it doesn't hide the data */}
          <Box
            data-testid="cbg-touch-tooltip-cursor"
            sx={{
              position: 'absolute',
              left: x,
              top: poolRect.top,
              height: poolRect.height,
              borderLeft: '1px dashed var(--gray-medium)'
            }}
          />
        </Tooltip>
        <Box
          data-testid="cbg-touch-tooltip-circle"
          sx={{
            position: 'absolute',
            left: x - CIRCLE_SIZE_PX / 2,
            top: y - CIRCLE_SIZE_PX / 2,
            width: CIRCLE_SIZE_PX,
            height: CIRCLE_SIZE_PX,
            borderRadius: '50%',
            backgroundColor: getCircleColor(bgClass)
          }}
        />
      </Box>
    </ClickAwayListener>
  )
}
