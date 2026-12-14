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
import { type TimeZoneChange } from 'medical-domain'
import moment from 'moment-timezone'
import { getDateTimeFormat } from '../datetime/datetime.util'

export interface TimeChangeInfo {
  title: string
  isTimeChangeOnly: boolean
  previousTime: string
  newTime: string
  previousTimezone: string
  newTimezone: string
}

export const getTimeChangeInfo = (timeChange: TimeZoneChange): TimeChangeInfo => {
  const previousTimezone = timeChange.from.timeZoneName
  const newTimezone = timeChange.to.timeZoneName
  const isTimeChangeOnly = previousTimezone === newTimezone

  const momentPreviousTime = moment.tz(timeChange.from.time, previousTimezone)
  const momentNewTime = moment.tz(timeChange.to.time, newTimezone)
  const format = getDateTimeFormat(momentPreviousTime, momentNewTime)

  return {
    title: isTimeChangeOnly ? t('Time Change') : t('Timezone Change'),
    isTimeChangeOnly,
    previousTime: momentPreviousTime.format(format),
    newTime: momentNewTime.format(format),
    previousTimezone,
    newTimezone
  }
}
