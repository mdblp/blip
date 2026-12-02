/*
 * Copyright (c) 2023-2026, Diabeloop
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
import {
  type Bolus,
  BolusSubtype,
  DatumType,
  Prescriptor,
  type TimePrefs,
  type Wizard,
  WizardInputMealFat,
  WizardInputMealSource
} from 'medical-domain'
import { type DailyDatumLine } from '../../models/daily-datum-info.model'
import { BolusType } from '../../models/enums/bolus-type.enum'
import { TooltipColor } from '../../models/enums/tooltip-color.enum'
import { inRange } from 'lodash'
import { formatDecimalNumber, formatInputTime, formatInsulin } from '../format/format.util'

const DEFAULT_PROGRAMMED_VALUE = 0
const MINIMAL_OVERRIDE = 0.1 // Minimum override value to be considered an override

export const getBolusType = (insulinEvent: Bolus | Wizard): BolusType => {
  if (insulinEvent.type === DatumType.Wizard) {
    if (insulinEvent.inputMeal?.source === WizardInputMealSource.Umm) {
      return BolusType.Umm
    }
    return BolusType.Meal
  }
  const bolus = getBolusFromInsulinEvent(insulinEvent)
  if (bolus?.subType === BolusSubtype.Pen) {
    return BolusType.Pen
  }
  if (bolus?.prescriptor === Prescriptor.Manual) {
    return BolusType.Manual
  }
  if (bolus?.prescriptor === Prescriptor.EatingShortlyManagement) {
    return BolusType.EatingShortly
  }
  if (bolus?.subType === BolusSubtype.Biphasic) {
    return BolusType.Meal
  }
  return BolusType.Correction
}

export const getDelivered = (bolus: Bolus | null): number => {
  if (!bolus?.normal || !inRange(bolus?.normal, Infinity)) {
    return Number.NaN
  }
  return bolus.normal
}

export const isInterruptedBolus = (bolus: Bolus): boolean => {
  const cancelledDuringNormal = Number.isFinite(bolus?.normal) &&
    Number.isFinite(bolus?.expectedNormal) &&
    bolus?.normal !== bolus?.expectedNormal

  if (inRange(bolus?.normal, Infinity)) {
    return cancelledDuringNormal
  }
  return false
}

export const getProgrammed = (bolus?: Bolus): number | undefined => {
  if (!bolus) {
    return DEFAULT_PROGRAMMED_VALUE
  }

  return Number.isFinite(bolus.expectedNormal) ? bolus.expectedNormal : bolus.normal
}

/**
 * The larger of a bolus's expected and actually-delivered amounts, so an interrupted bolus
 * still sizes/sorts off its original programmed amount rather than what was cut short.
 */
export const getMaxProgrammedBolusAmount = (bolus: Bolus): number => {
  const expectedNormal = Number.isFinite(bolus.expectedNormal) ? bolus.expectedNormal as number : 0
  const normal = Number.isFinite(bolus.normal) ? bolus.normal : 0
  return Math.max(expectedNormal, normal)
}

export const getRecommended = (wizard: Wizard): number => {
  if (!wizard.recommended) {
    return Number.NaN
  }

  const netRecommendation = wizard.recommended?.net || null
  if (netRecommendation !== null) {
    return netRecommendation
  }

  const carbValue: number = wizard.recommended.carb || 0
  const correctionValue: number = wizard.recommended.correction || 0
  const recommendation = carbValue + correctionValue

  return fixFloatingPoint(recommendation)
}

export const getBolusFromInsulinEvent = (insulinEvent: Bolus | Wizard): Bolus | null => {
  return insulinEvent.type === DatumType.Wizard ? insulinEvent.bolus : insulinEvent
}

export const isBolusWithDelivered = (bolus: Bolus): boolean => {
  const delivered = getDelivered(bolus)

  return Number.isFinite(delivered) && delivered > 0
}

export const isBolusWithUndelivered = (bolus: Bolus): boolean => {
  const delivered = getDelivered(bolus)
  const programmed = getProgrammed(bolus) ?? 0

  return Number.isFinite(delivered) && Number.isFinite(programmed) && programmed > delivered
}

export const isMealWithOverride = (meal: Wizard): boolean => {
  const bolus = getBolusFromInsulinEvent(meal)
  if (!bolus) {
    return false
  }

  const recommended = getRecommended(meal)
  const programmed = getProgrammed(bolus) ?? 0
  const overrideValue = Math.abs(programmed - recommended)

  return Number.isFinite(recommended) && Number.isFinite(programmed) &&
    programmed > recommended && overrideValue >= MINIMAL_OVERRIDE
}

export const isMealWithUnderride = (meal: Wizard): boolean => {
  const bolus = getBolusFromInsulinEvent(meal)
  if (!bolus) {
    return false
  }

  const recommended = getRecommended(meal)
  const programmed = getProgrammed(bolus) ?? 0
  const underrideValue = Math.abs(programmed - recommended)

  return Number.isFinite(recommended) && Number.isFinite(programmed) &&
    programmed < recommended && underrideValue >= MINIMAL_OVERRIDE
}

export const isMealWithDelivered = (meal: Wizard): boolean => {
  const bolus = getBolusFromInsulinEvent(meal)
  if (!bolus) {
    return false
  }

  return isBolusWithDelivered(bolus)
}

export const isMealWithUndelivered = (meal: Wizard): boolean => {
  const bolus = getBolusFromInsulinEvent(meal)
  if (!bolus) {
    return false
  }

  return isBolusWithUndelivered(bolus)
}

const fixFloatingPoint = (value: number): number => {
  return Number.parseFloat(formatDecimalNumber(value, 3))
}

const getTitleByBolusType = (bolusType: BolusType): string => {
  switch (bolusType) {
    case BolusType.Manual:
      return t('Manual Bolus')
    case BolusType.Meal:
    case BolusType.EatingShortly:
      return t('Meal Bolus')
    case BolusType.Correction:
      return t('Correction')
    case BolusType.Pen:
      return t('bolus_pen')
    default:
      return ''
  }
}

export const getBolusInfo = (bolus: Bolus | Wizard, timePrefs: TimePrefs): { title: string, lineGroups: DailyDatumLine[][] } => {
  const isWizard = bolus.type === DatumType.Wizard
  const bolusData = getBolusFromInsulinEvent(bolus)
  const bolusType = getBolusType(bolus)
  const insulinUnitLabel = t('U')

  // Common properties
  const prescriptor = bolusData?.prescriptor
  const shouldDisplayPrescriptor = prescriptor && prescriptor !== Prescriptor.Manual
  const bolusSubType = bolusData?.subType
  const iob = bolusData?.insulinOnBoard
  const delivered = getDelivered(bolusData)
  const isInterrupted = isInterruptedBolus(bolusData as Bolus)
  const programmed = getProgrammed(bolusData as Bolus) ?? 0

  // Wizard-specific properties
  const carbs = (bolus as Wizard).carbInput
  const isFatMeal = (bolus as Wizard).inputMeal?.fat === WizardInputMealFat.Yes
  const inputTime = (bolus as Wizard).inputTime
  const recommended = getRecommended(bolus as Wizard)
  const isMealWithoutBolus = isWizard && carbs && !bolusData

  const rawOverride = programmed - recommended
  const override = formatInsulin(rawOverride)
  const overrideValue = programmed > recommended ? `+${override}` : override.toString()
  const shouldDisplayOverride = isWizard && !isMealWithoutBolus && Number.isFinite(programmed) && Number.isFinite(recommended) && Math.abs(rawOverride) >= MINIMAL_OVERRIDE
  const shouldDisplayRecommended = isWizard && !isMealWithoutBolus && (isInterrupted || shouldDisplayOverride) && Number.isFinite(recommended)

  // Each group is separated by a divider in the tooltip
  const lineGroups: DailyDatumLine[][] = [[]]
  const addLine = (line: DailyDatumLine): void => {
    lineGroups[lineGroups.length - 1].push(line)
  }
  const addDivider = (): void => {
    lineGroups.push([])
  }

  if (isWizard && carbs) {
    addLine({ label: t('Carbs'), value: carbs, units: t('g') })
  }
  if (isWizard && isFatMeal) {
    addLine({ label: t('High fat meal') })
  }
  if (bolusType === BolusType.EatingShortly) {
    addLine({ label: t('meal-without-carb-counting') })
  }
  if (isWizard && inputTime) {
    addLine({ label: t('Entered at'), value: formatInputTime(inputTime, timePrefs) })
  }
  if (iob) {
    addLine({ label: t('IOB'), value: formatInsulin(iob), units: insulinUnitLabel })
  }
  if (isWizard && (shouldDisplayPrescriptor ?? bolusSubType)) {
    addDivider()
  }
  if (shouldDisplayPrescriptor) {
    addLine({ label: t('Prescribed by Loop Mode') })
  }
  if (bolusSubType && bolusSubType !== BolusSubtype.Pen) {
    addLine({ label: t('bolus_type'), value: t(`bolus_${bolusSubType}`) })
  }
  if (shouldDisplayOverride || shouldDisplayRecommended) {
    addDivider()
  }
  if (shouldDisplayRecommended) {
    addLine({ label: t('Recommended'), value: formatInsulin(recommended), units: insulinUnitLabel, isBold: true })
  }
  if (shouldDisplayOverride) {
    addLine({ label: t('Override'), value: overrideValue, units: insulinUnitLabel, isBold: true, customColor: TooltipColor.Undelivered })
  }
  if (isInterrupted) {
    addLine({ label: t('Undelivered'), value: formatInsulin(programmed - delivered), units: insulinUnitLabel, isBold: true, customColor: TooltipColor.Undelivered })
  }
  if (Number.isFinite(delivered)) {
    addLine({ label: t('Delivered'), value: formatInsulin(delivered), units: insulinUnitLabel, isBold: true })
  }
  if (isMealWithoutBolus) {
    addDivider()
    addLine({ label: t('no-bolus-recommended'), isBold: true })
  }

  return {
    title: getTitleByBolusType(bolusType),
    lineGroups: lineGroups.filter((lines) => lines.length > 0)
  }
}
