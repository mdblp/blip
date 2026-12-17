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

import calibrationIcon from 'calibration.svg'
import { BgClass, ClassificationType, type Smbg, type TimePrefs } from 'medical-domain'
import React, { type FunctionComponent } from 'react'
import { type BgPrefs } from '../../../models/blood-glucose.model'
import { convertBgClassesToBgBounds, getBgClass, getBloodGlucoseInfo } from '../../../utils/blood-glucose/blood-glucose.util'
import { getDateTitleForBaseDatum } from '../../../utils/tooltip/tooltip.util'
import { DailyDrawer } from '../common/daily-drawer'
import { DailyDrawerAvatar } from '../common/daily-drawer-avatar'
import { DailyDrawerLine } from '../common/daily-drawer-line'
import { DailyDrawerSection } from '../common/daily-drawer-section'

const getAvatarColor = (bgClass: BgClass): string => {
  switch (bgClass) {
    case BgClass.Low:
    case BgClass.VeryLow:
      return 'var(--error-color-main)'
    case BgClass.High:
    case BgClass.VeryHigh:
      return 'var(--warning-color-main)'
    case BgClass.Target:
    default:
      return 'var(--info-color-main)'
  }
}

interface SmbgDrawerProps {
  datum: Smbg
  bgPrefs: BgPrefs
  timePrefs: TimePrefs
  onClose: () => void
}

export const SmbgDrawer: FunctionComponent<SmbgDrawerProps> = (props) => {
  const { datum: smbg, bgPrefs, timePrefs, onClose } = props
  const bgClass = getBgClass(convertBgClassesToBgBounds(bgPrefs.bgClasses, bgPrefs.bgUnits), smbg.value, ClassificationType.FiveWay)
  const { title, lines } = getBloodGlucoseInfo(smbg, bgPrefs.bgUnits, true)

  return (
    <DailyDrawer onClose={onClose}>
      <DailyDrawerSection
        icon={
          <DailyDrawerAvatar backgroundColor={getAvatarColor(bgClass)}>
            <img src={calibrationIcon} alt="" height={32} />
          </DailyDrawerAvatar>
        }
        title={title}
        dateTitle={getDateTitleForBaseDatum(smbg, timePrefs)}
        content={<>{lines.map((line) => <DailyDrawerLine key={line.label} {...line} units={bgPrefs.bgUnits} />)}</>}
        hasHeaderDivider
      />
    </DailyDrawer>
  )
}
