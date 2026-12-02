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

import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import eatingShortlyIcon from 'eating-shortly.svg'
import { type TimePrefs, type Wizard } from 'medical-domain'
import React, { type FunctionComponent } from 'react'
import colors from '../../../styles/colors.css'
import { getBolusInfo } from '../../../utils/bolus/bolus.util'
import { getDateTitleForBaseDatum } from '../../../utils/tooltip/tooltip.util'
import { DailyDrawer } from '../common/daily-drawer'
import { DailyDrawerSection } from '../common/daily-drawer-section'
import { DailyDrawerLine } from '../common/daily-drawer-line'

interface MealDrawerProps {
  datum: Wizard
  timePrefs: TimePrefs
  onClose: () => void
}

export const MealDrawer: FunctionComponent<MealDrawerProps> = (props) => {
  const { datum: meal, timePrefs, onClose } = props

  const { title, lineGroups } = getBolusInfo(meal, timePrefs)

  return (
    <DailyDrawer onClose={onClose}>
      <DailyDrawerSection
        icon={
          <Avatar sx={{ bgcolor: colors.bolusMeal, width: 48, height: 48 }}>
            <img src={eatingShortlyIcon} alt="" height={32} />
          </Avatar>
        }
        title={title}
        dateTitle={getDateTitleForBaseDatum(meal, timePrefs)}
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
