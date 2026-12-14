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

import Grid from '@mui/material/Grid'
import { t } from 'i18next'
import React, { type FunctionComponent } from 'react'
import { type TimeChangeInfo } from '../../../utils/time-change/time-change.util'
import { TooltipLine } from '../common/tooltip-line/tooltip-line'
import styles from './time-change-tooltip.css'

interface TimeChangeContentProps {
  timeChangeInfo: TimeChangeInfo
}

export const TimeChangeContent: FunctionComponent<TimeChangeContentProps> = (props) => {
  const { isTimeChangeOnly, previousTime, newTime, previousTimezone, newTimezone } = props.timeChangeInfo

  if (isTimeChangeOnly) {
    return (
      <>
        <TooltipLine label={t('previous-time')} value={previousTime} />
        <TooltipLine label={t('new-time')} value={newTime} />
      </>
    )
  }

  return (
    <Grid container spacing={1}>
      <Grid size={4}>
        {t('previous-time')}
      </Grid>
      <Grid className={styles.value} size={3}>
        {previousTime}
      </Grid>
      <Grid className={styles.value} size={5}>
        <span className={styles.timezone}>{previousTimezone}</span>
      </Grid>
      <Grid size={4}>
        {t('new-time')}
      </Grid>
      <Grid className={styles.value} size={3}>
        {newTime}
      </Grid>
      <Grid className={styles.value} size={5}>
        <span className={styles.timezone}>{newTimezone}</span>
      </Grid>
    </Grid>
  )
}
