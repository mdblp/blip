import { useTranslation } from 'react-i18next'
import { GenericListCard } from '../generic-list-card/generic-list-card'
import React, { type FC, useMemo } from 'react'
import { AppUserRoute } from '../../models/enums/routes.enum'
import { DblParameter } from 'medical-domain'
import { ViewMoreLink } from '../buttons/view-more-link'
import { useAuth } from '../../lib/auth'
import { cardStyle } from './card-style'
import Typography from '@mui/material/Typography'
import { Patient } from '../../lib/patient/models/patient.model'
import {
  getPatientDisplayInfo
} from '../../pages/patient-view/patient-profile/sections/personal-information/patient-personal-information.util'
import { formatNumberForLang, MISSING_NUMERIC_VALUE } from '../../lib/language'
import Box from '@mui/material/Box'
import { formatDateWithMomentShortFormat } from '../../lib/utils'
import { useLocation } from 'react-router-dom'
import { PatientDiabeticProfileChip } from '../chips/patient-diabetic-profile-chip'

interface PatientProfileSectionsOverviewCardsProps {
  patient: Patient
}

export const PatientProfileSectionsOverviewCards: FC<PatientProfileSectionsOverviewCardsProps> = ({ patient }: PatientProfileSectionsOverviewCardsProps) => {
  const { t } = useTranslation()
  const { classes: { cards, cardsHeader } } = cardStyle()
  const { user } = useAuth()
  const patientInfo = useMemo(() => getPatientDisplayInfo(patient), [patient])
  const { pathname } = useLocation()
  const urlPrefix = pathname.substring(0, pathname.lastIndexOf('/'))

  const isNA = (formattedString: string): boolean => !formattedString || /n\/?a/i.test(formattedString)

  // equipmentDate is already N/A when missing: formatting it would display "Invalid date"
  const formattedDate = isNA(patientInfo.equipmentDate)
    ? ''
    : formatDateWithMomentShortFormat(patientInfo.equipmentDate, t('short-date'))

  // Same placeholders as the information section: -- for a missing number, N/A for a missing text
  const valueOrNA = (formattedString: string): string => isNA(formattedString) ? t('N/A') : formattedString
  const { birthdate, weight, height } = patient.profile

  const getTableProfileInformation = (): { value: string, label: string }[] => {

    return [
      { label: t('age'), value: birthdate ? patientInfo.age : MISSING_NUMERIC_VALUE },
      {
        label: t(`params|${DblParameter.Weight}`),
        value: weight?.value ? formatNumberForLang(patientInfo.weight) : MISSING_NUMERIC_VALUE
      },
      {
        label: t(`params|${DblParameter.Height}`),
        value: height?.value ? formatNumberForLang(patientInfo.height) : MISSING_NUMERIC_VALUE
      },
      { label: t('equipment-date'), value: valueOrNA(formattedDate) },
      { label: t(`params|${DblParameter.InsulinType}`), value: valueOrNA(patientInfo.insulinType) }
    ]
  }

  const getTableLeadCliniciansInformation = (): { value: string, label: string }[] => {
    return [
      { label: t('lead-clinicians-count'), value: `${patient.leadClinicians.length}` }
    ]
  }

  return (
    <>
      <GenericListCard
        cardClassName={cards}
        cardHeaderClassName={cardsHeader}
        title={t('information')}
        tableLines={getTableProfileInformation()}
        data-testid="patient-profile-overview-section-information"
        headerAction={
          <ViewMoreLink dataTestId="link-patient-profile-info"
                        targetRoute={`${urlPrefix}${AppUserRoute.PatientProfileInformationSection}`} />
        }
      />

      <GenericListCard
        cardClassName={cards}
        cardHeaderClassName={cardsHeader}
        title={t('lead-clinicians')}
        tableLines={getTableLeadCliniciansInformation()}
        data-testid="patient-profile-overview-section-lead-clinicians"
        headerAction={
          <ViewMoreLink dataTestId="link-patient-profile-lead-clinicians"
                        targetRoute={`${urlPrefix}${AppUserRoute.PatientProfileLeadCliniciansSection}`} />
        }
      />
      {user.isUserHcp() &&
        <>
          <GenericListCard
            cardClassName={cards}
            cardHeaderClassName={cardsHeader}
            title={t('range')}
            data-testid="patient-profile-overview-section-range"
            headerAction={
              <ViewMoreLink dataTestId="link-patient-profile-range"
                            targetRoute={`${urlPrefix}${AppUserRoute.PatientProfileRangeSection}`} />
            }
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                width: "100%",
                alignItems: "center"
              }}
            >
              <Typography variant="body2">{t('patient-profile')}</Typography>
              <PatientDiabeticProfileChip patientDiabeticType={patient.diabeticProfile.type} />
            </Box>
          </GenericListCard>

          <GenericListCard
            cardClassName={cards}
            cardHeaderClassName={cardsHeader}
            title={t('alerts')}
            data-testid="patient-profile-overview-section-alerts"
            headerAction={
              <ViewMoreLink dataTestId="link-patient-profile-alerts"
                            targetRoute={`${urlPrefix}${AppUserRoute.PatientProfileAlertsSection}`} />
            }
          >
            <Typography variant="body2">{t('monitoring-alerts-configuration')}</Typography>
          </GenericListCard>
        </>
      }
    </>
  )
}
