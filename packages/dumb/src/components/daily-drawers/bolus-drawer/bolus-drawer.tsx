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

import EditIcon from '@mui/icons-material/Edit'
import SyncIcon from '@mui/icons-material/Sync'
import Box from '@mui/material/Box'
import manualBolusIcon from 'manual-bolus.svg'
import { type Bolus, type TimePrefs, type Wizard } from 'medical-domain'
import React, { type FunctionComponent } from 'react'
import { BolusType } from '../../../models/enums/bolus-type.enum'
import colors from '../../../styles/colors.css'
import { getBolusInfo, getBolusType } from '../../../utils/bolus/bolus.util'
import { getDateTitleForBaseDatum } from '../../../utils/tooltip/tooltip.util'
import { DailyDrawer } from '../common/daily-drawer'
import { DailyDrawerAvatar } from '../common/daily-drawer-avatar'
import { DailyDrawerSection } from '../common/daily-drawer-section'
import { DailyDrawerLine } from '../common/daily-drawer-line'
import { EatingShortlyIcon } from '../common/eating-shortly-icon'
import { MealIcon } from '../common/meal-icon'

interface BolusDrawerProps {
  datum: Bolus | Wizard
  timePrefs: TimePrefs
  onClose: () => void
}

const getIconByBolusType = (bolusType: BolusType): JSX.Element => {
  switch (bolusType) {
    case BolusType.Correction:
      return (
        <DailyDrawerAvatar backgroundColor={colors.bolusCorrection}>
          <SyncIcon />
        </DailyDrawerAvatar>
      )
    case BolusType.Manual:
      return (
        <DailyDrawerAvatar backgroundColor={colors.bolusManual}>
          <img src={manualBolusIcon} alt="" height={48} />
        </DailyDrawerAvatar>
      )
    case BolusType.Pen:
      return (
        <DailyDrawerAvatar backgroundColor={colors.bolusPen}>
          <EditIcon />
        </DailyDrawerAvatar>
      )
    case BolusType.EatingShortly:
      return <EatingShortlyIcon />
    case BolusType.Meal:
      return <MealIcon backgroundColor={colors.bolusMeal} />
    default:
      return <></>
  }
}

export const BolusDrawer: FunctionComponent<BolusDrawerProps> = (props) => {
  const { datum: bolus, timePrefs, onClose } = props

  const { title, lineGroups } = getBolusInfo(bolus, timePrefs)

  return (
    <DailyDrawer onClose={onClose}>
      <DailyDrawerSection
        icon={getIconByBolusType(getBolusType(bolus))}
        title={title}
        dateTitle={getDateTitleForBaseDatum(bolus, timePrefs)}
        content={
          <>
            {lineGroups.map((lines, index) => (
              <Box key={lines[0].label} sx={{ marginTop: index > 0 ? 2 : 0 }}>
                {lines.map((line) => <DailyDrawerLine key={line.label} {...line} />)}
              </Box>
            ))}
          </>
        }
        hasHeaderDivider
      />
    </DailyDrawer>
  )
}
