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
import Avatar from '@mui/material/Avatar'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import eatingShortlyIcon from 'eating-shortly.svg'
import manualBolusIcon from 'manual-bolus.svg'
import { type Bolus, type TimePrefs, type Wizard } from 'medical-domain'
import React, { type FunctionComponent } from 'react'
import { BolusType } from '../../../models/enums/bolus-type.enum'
import colors from '../../../styles/colors.css'
import { getBolusInfo, getBolusType } from '../../../utils/bolus/bolus.util'
import { getDateTitleForBaseDatum } from '../../../utils/tooltip/tooltip.util'
import { DailyDrawer } from '../common/daily-drawer'
import { DailyDrawerSection } from '../common/daily-drawer-section'
import { DailyDrawerLine } from '../common/daily-drawer-line'

interface BolusDrawerProps {
  datum: Bolus | Wizard
  timePrefs: TimePrefs
  onClose: () => void
}

const EATING_SHORTLY_COLOR = 'var(--bolus-eating-shortly)'

const getMealAvatar = (bgcolor: string): JSX.Element => (
  <Avatar sx={{ bgcolor, width: 48, height: 48 }}>
    <img src={eatingShortlyIcon} alt="" height={32} />
  </Avatar>
)

const getIconByBolusType = (bolusType: BolusType): JSX.Element => {
  switch (bolusType) {
    case BolusType.Correction:
      return (
        <Avatar sx={{ bgcolor: 'var(--bolus-correction)', width: 48, height: 48 }}>
          <SyncIcon />
        </Avatar>
      )
    case BolusType.Manual:
      return (
        <Avatar sx={{ bgcolor: colors.bolusManual, width: 48, height: 48 }}>
          <img src={manualBolusIcon} alt="" height={48} />
        </Avatar>
      )
    case BolusType.Pen:
      return (
        <Avatar sx={{ bgcolor: colors.bolusPen, width: 48, height: 48 }}>
          <EditIcon />
        </Avatar>
      )
    case BolusType.EatingShortly:
      return (
        <Badge
          overlap="circular"
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          badgeContent="A"
          sx={(theme) => ({
            '& .MuiBadge-badge': {
              bgcolor: EATING_SHORTLY_COLOR,
              color: theme.palette.common.white,
              border: `2px solid ${theme.palette.common.white}`,
              fontWeight: 'bold',
              width: 20,
              height: 20,
              minWidth: 0,
              padding: 0,
              borderRadius: '50%'
            }
          })}
        >
          {getMealAvatar(EATING_SHORTLY_COLOR)}
        </Badge>
      )
    case BolusType.Meal:
      return getMealAvatar(colors.bolusMeal)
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
              <Box key={index} sx={{ marginTop: index > 0 ? 2 : 0 }}>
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
