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

import { type EatingShortlyEvent, type TimePrefs } from 'medical-domain'
import React, { type FunctionComponent } from 'react'
import { getEatingShortlyInfo } from '../../../utils/eating-shortly/eating-shortly.util'
import { getDateTitleForBaseDatum } from '../../../utils/tooltip/tooltip.util'
import { DailyDrawer } from '../common/daily-drawer'
import { DailyDrawerSection } from '../common/daily-drawer-section'
import { DailyDrawerLine } from '../common/daily-drawer-line'
import { EatingShortlyIcon } from '../common/eating-shortly-icon'

interface EatingShortlyDrawerProps {
  datum: EatingShortlyEvent
  timePrefs: TimePrefs
  onClose: () => void
}

export const EatingShortlyDrawer: FunctionComponent<EatingShortlyDrawerProps> = (props) => {
  const { datum: eatingShortly, timePrefs, onClose } = props

  const { title, lines } = getEatingShortlyInfo()

  return (
    <DailyDrawer onClose={onClose}>
      <DailyDrawerSection
        icon={<EatingShortlyIcon />}
        title={title}
        dateTitle={getDateTitleForBaseDatum(eatingShortly, timePrefs)}
        content={<>{lines.map((line) => <DailyDrawerLine key={line.label} {...line} />)}</>}
        hasHeaderDivider
      />
    </DailyDrawer>
  )
}
