/*
 * Copyright (c) 2023-2026, Diabeloop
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

import { type Bolus, type Wizard } from 'medical-domain'
import React, { type FC, Fragment } from 'react'
import { DailyTooltipProps } from '../../../models/daily-tooltip-props.model'
import { BolusType } from '../../../models/enums/bolus-type.enum'
import colors from '../../../styles/colors.css'
import commonStyles from '../../../styles/tooltip-common.css'
import { getBolusInfo, getBolusType } from '../../../utils/bolus/bolus.util'
import { getDateTitleForBaseDatum } from '../../../utils/tooltip/tooltip.util'
import { TooltipLine } from '../common/tooltip-line/tooltip-line'
import { DEFAULT_TOOLTIP_OFFSET, Tooltip } from '../common/tooltip/tooltip'
import styles from './bolus-tooltip.css'

const getColorByBolusType = (bolusType: BolusType): string => {
  switch (bolusType) {
    case BolusType.Manual:
      return colors.darkBlueBackground
    case BolusType.Meal:
    case BolusType.EatingShortly:
      return colors.greenBackground
    case BolusType.Correction:
      return colors.blueBackground
    case BolusType.Pen:
      return colors.purpleBackground
    default:
      return ''
  }
}

export const BolusTooltip: FC<DailyTooltipProps<Bolus | Wizard>> = (props) => {
  const { datum: bolus, position, side, timePrefs } = props

  const { title, lineGroups } = getBolusInfo(bolus, timePrefs)

  return (
    <Tooltip
      dateTitle={getDateTitleForBaseDatum(bolus, timePrefs)}
      title={title}
      backgroundColor={getColorByBolusType(getBolusType(bolus))}
      position={position}
      side={side}
      offset={DEFAULT_TOOLTIP_OFFSET}
      content={
        <div className={commonStyles.containerFlexLarge} id="bolus-tooltip-content">
          {lineGroups.map((lines, index) => (
            <Fragment key={lines[0].label}>
              {index > 0 && <div className={styles.dividerSmall} />}
              {lines.map((line) => <TooltipLine key={line.label} {...line} />)}
            </Fragment>
          ))}
        </div>
      }
    />
  )
}
