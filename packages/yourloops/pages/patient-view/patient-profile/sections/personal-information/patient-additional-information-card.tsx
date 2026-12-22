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

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import React, { type FC } from 'react'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import { GenericListCard } from '../../../../../components/generic-list-card/generic-list-card'
import { cardStyle } from '../../../../../components/overview-cards/card-style'
import { type Patient } from '../../../../../lib/patient/models/patient.model'
import { MISSING_NUMERIC_VALUE } from '../../../../../lib/language'
import { PatientProfileCardLine } from '../../box/patient-profile-card-line'

interface PatientAdditionalInformationCardProps {
  patient: Patient
}

export const PatientAdditionalInformationCard: FC<PatientAdditionalInformationCardProps> = ({ patient }) => {
  const { t } = useTranslation()
  const { classes: { cards, cardsHeader } } = cardStyle()
  const { profile } = patient
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))


  const diet = profile.diet?.map((option) => t(option)).join(', ')
  const physicalActivities = profile.physicalActivities?.map((option) => t(`params|${option}`)).join(', ')
  const hours = profile.hoursSpentOnPhysicalActivitiesPerWeek

  return (
    <GenericListCard
      cardClassName={cards}
      cardHeaderClassName={cardsHeader}
      title={t('additional-information')}
      data-testid="patient-additional-information-card"
    >
      <PatientProfileCardLine dataTestId="drug-treatment" label={t('drug-treatment-other-than-insulin')} value={profile.drugTreatment || t('N/A')} />
      <PatientProfileCardLine dataTestId="profession" label={t('profession')} value={profile.profession || t('N/A')} />
      <PatientProfileCardLine dataTestId="diet" label={t('diet')} value={diet || t('N/A')} />
      <PatientProfileCardLine dataTestId="hobby" label={t('hobby')} value={profile.hobbies || t('N/A')} />
      <Typography variant="body2" className="bold" data-testid="physical-activity-heading">{t('physical-activity')}</Typography>
      <PatientProfileCardLine dataTestId="physical-activity" label={t('physical-activity')} value={physicalActivities || t('N/A')} />
      <PatientProfileCardLine
        dataTestId="physical-activity-duration"
        label={ isMobile ? t('duration-per-week-mobile') : t('duration-per-week')}
        value={hours !== null && hours !== undefined ? `${hours}` : MISSING_NUMERIC_VALUE}
        suffix={hours !== null && hours !== undefined ? t('hours') : undefined}
      />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Typography variant="body2" className="bold">{t('open-comments')}</Typography>
        <Typography variant="body2" sx={{ wordBreak: 'break-word', whiteSpace: 'pre-line' }} data-testid="open-comments-value">
          {profile.comments || t('N/A')}
        </Typography>
      </Box>
    </GenericListCard>
  )
}
