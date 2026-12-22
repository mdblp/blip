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

import React, { type FC, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { formatBirthdate, formatDate } from 'dumb'
import { DblParameter } from 'medical-domain'
import { GenericListCard } from '../../../../../components/generic-list-card/generic-list-card'
import { cardStyle } from '../../../../../components/overview-cards/card-style'
import { PatientDiabeticProfileChip } from '../../../../../components/chips/patient-diabetic-profile-chip'
import { getUserName } from '../../../../../lib/auth/user.util'
import { formatNumberForLang, MISSING_NUMERIC_VALUE } from '../../../../../lib/language'
import { type Patient } from '../../../../../lib/patient/models/patient.model'
import { PatientProfileCardLine } from '../../box/patient-profile-card-line'
import { getPatientDisplayInfo } from './patient-personal-information.util'

interface PatientInformationCardProps {
  patient: Patient
  dateOfBirthHidden: boolean
}

export const PatientInformationCard: FC<PatientInformationCardProps> = ({ patient, dateOfBirthHidden }) => {
  const { t } = useTranslation()
  const { classes: { cards, cardsHeader } } = cardStyle()
  const patientInfo = useMemo(() => getPatientDisplayInfo(patient), [patient])
  const { profile, settings } = patient

  const a1c = settings?.a1c
  const hasA1c = !!a1c?.value && !!a1c?.date

  return (
    <GenericListCard
      cardClassName={cards}
      cardHeaderClassName={cardsHeader}
      title={getUserName(profile.firstName, profile.lastName, profile.fullName) || t('N/A')}
      data-testid="patient-information-card"
    >
      <PatientProfileCardLine
        dataTestId="patient-profile"
        label={t('patient-profile')}
        value={<PatientDiabeticProfileChip patientDiabeticType={patient.diabeticProfile.type} />}
      />
      {dateOfBirthHidden
        ? <PatientProfileCardLine dataTestId="age" label={t('age')} value={profile.birthdate ? patientInfo.age : MISSING_NUMERIC_VALUE} />
        : <PatientProfileCardLine dataTestId="date-of-birth" label={t('date-of-birth')} value={profile.birthdate ? formatBirthdate(profile.birthdate) : t('N/A')} />
      }
      <PatientProfileCardLine dataTestId="gender" label={t('gender')} value={patientInfo.gender} />
      <PatientProfileCardLine
        dataTestId="weight"
        label={t(`params|${DblParameter.Weight}`)}
        value={profile.weight?.value ? formatNumberForLang(`${profile.weight.value}`) : MISSING_NUMERIC_VALUE}
        suffix={profile.weight?.value ? profile.weight.unit : undefined}
      />
      <PatientProfileCardLine
        dataTestId="height"
        label={t(`params|${DblParameter.Height}`)}
        value={profile.height?.value ? formatNumberForLang(`${profile.height.value}`) : MISSING_NUMERIC_VALUE}
        suffix={profile.height?.value ? profile.height.unit : undefined}
      />
      <PatientProfileCardLine dataTestId="email" label={t('email')} value={profile.email || t('N/A')} />
      <PatientProfileCardLine dataTestId="equipment-date" label={t('equipment-date')} value={patientInfo.equipmentDate} />
      <PatientProfileCardLine
        dataTestId="hba1c"
        label={t('hba1c')}
        value={hasA1c ? `${formatNumberForLang(`${a1c.value}`)}%` : MISSING_NUMERIC_VALUE}
        suffix={hasA1c ? `(${formatDate(a1c.date)})` : undefined}
      />
      <PatientProfileCardLine dataTestId="glycemia-units" label={t('glycemia-units')} value={patientInfo.dbUnits} />
      <PatientProfileCardLine dataTestId="insulin-type" label={t(`params|${DblParameter.InsulinType}`)} value={patientInfo.insulinType} />
    </GenericListCard>
  )
}
