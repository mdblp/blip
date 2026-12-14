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

import { t } from 'i18next'
import { type Basal, BasalDeliveryType } from 'medical-domain'
import moment from 'moment-timezone'
import { type DailyDatumInfo, type DailyDatumLine } from '../../models/daily-datum-info.model'

export const isBasalLoopModeOn = (basal: Basal): boolean => basal.deliveryType === BasalDeliveryType.Automated

export const getBasalInfo = (basal: Basal): DailyDatumInfo => {
  const endTime = moment.tz(basal.epochEnd, basal.timezone).format(t('h:mm a'))
  const rateValue = Number(basal.rate).toFixed(2)
  const isTemp = basal.deliveryType === BasalDeliveryType.Temporary
  const loopModeLabel = isBasalLoopModeOn(basal) ? t('wheel-label-on') : t('wheel-label-off')

  const lines: DailyDatumLine[] = [{ label: t('end-time'), value: endTime }]
  if (isTemp) {
    lines.push({ label: t('temp-basal') })
  } else {
    lines.push({ label: t('Loop mode status'), value: loopModeLabel })
  }
  lines.push({ label: t('Delivered'), value: rateValue, units: t('basal-rate-unit'), isBold: true })

  return {
    title: t('basal-rate'),
    lines
  }
}
