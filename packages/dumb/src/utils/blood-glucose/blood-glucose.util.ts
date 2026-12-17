/*
 * Copyright (c) 2022-2026, Diabeloop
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

import { t } from 'i18next'
import { isNumber } from 'lodash'
import { type BgBounds, BgClass, type BgClasses, BgUnit, type Cbg, ClassificationType, defaultBgClasses, type Smbg } from 'medical-domain'
import { type DailyDatumInfo, type DailyDatumLine } from '../../models/daily-datum-info.model'
import { formatBgValue } from '../format/format.util'

export const convertBgClassesToBgBounds = (bgClasses: BgClasses, bgUnits: BgUnit): BgBounds => {
  return {
    veryLowThreshold: bgClasses.veryLow ? bgClasses.veryLow : defaultBgClasses[bgUnits].veryLow,
    targetLowerBound: bgClasses.low ? bgClasses.low : defaultBgClasses[bgUnits].low,
    targetUpperBound: bgClasses.target ? bgClasses.target : defaultBgClasses[bgUnits].target,
    veryHighThreshold: bgClasses.high ? bgClasses.high : defaultBgClasses[bgUnits].high
  }
}

export const getBgClass = (bgBounds: BgBounds, bgValue?: number, classificationType = ClassificationType.ThreeWay): BgClass => {
  if (!bgBounds || !isNumber(bgBounds.targetLowerBound) || !isNumber(bgBounds.targetUpperBound)) {
    throw new Error(
      'You must provide a `bgBounds` object with a `targetLowerBound` and a `targetUpperBound`!'
    )
  }
  if (!isNumber(bgValue) || bgValue <= 0) {
    throw new Error('You must provide a positive, numerical blood glucose value to categorize!')
  }

  const { veryLowThreshold, targetLowerBound, targetUpperBound, veryHighThreshold } = bgBounds

  if (classificationType !== ClassificationType.FiveWay) {
    return bgValue < targetLowerBound ? BgClass.Low : bgValue > targetUpperBound ? BgClass.High : BgClass.Target
  }

  if (bgValue < veryLowThreshold) {
    return BgClass.VeryLow
  }
  if (bgValue >= veryLowThreshold && bgValue < targetLowerBound) {
    return BgClass.Low
  }
  if (bgValue > targetUpperBound && bgValue <= veryHighThreshold) {
    return BgClass.High
  }
  if (bgValue > veryHighThreshold) {
    return BgClass.VeryHigh
  }
  return BgClass.Target
}

export const getBloodGlucoseInfo = (bloodGlucose: Cbg | Smbg, bgUnits: BgUnit, isSmbg?: boolean): DailyDatumInfo => {
  const lines: DailyDatumLine[] = [{ label: t('BG'), value: formatBgValue(bloodGlucose.value, bgUnits), isBold: true }]
  if (isSmbg) {
    lines.push({ label: t('Calibration') })
  }

  return {
    title: t('glycemia'),
    lines
  }
}
