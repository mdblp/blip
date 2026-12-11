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

import { type Iob, type TimePrefs } from 'medical-domain'
import React, { type FunctionComponent } from 'react'
import activeInsulinIcon from 'active-insulin.svg'
import { getIobInfo } from '../../../utils/iob/iob.util'
import { getDateTitleForBaseDatum } from '../../../utils/tooltip/tooltip.util'
import { DailyDrawer } from '../common/daily-drawer'
import { DailyDrawerAvatar } from '../common/daily-drawer-avatar'
import { DailyDrawerSection } from '../common/daily-drawer-section'
import { DailyDrawerLine } from '../common/daily-drawer-line'

interface IobDrawerProps {
  datum: Iob
  timePrefs: TimePrefs
  onClose: () => void
}

export const IobDrawer: FunctionComponent<IobDrawerProps> = (props) => {
  const { datum: iob, timePrefs, onClose } = props

  const { title, lines } = getIobInfo(iob)

  return (
    <DailyDrawer onClose={onClose}>
      <DailyDrawerSection
        icon={
          <DailyDrawerAvatar backgroundColor="var(--basal-automated)">
            <img src={activeInsulinIcon} alt="" width={34} />
          </DailyDrawerAvatar>
        }
        title={title}
        dateTitle={getDateTitleForBaseDatum(iob, timePrefs)}
        content={<>{lines.map((line) => <DailyDrawerLine key={line.label} {...line} />)}</>}
        hasHeaderDivider
      />
    </DailyDrawer>
  )
}
