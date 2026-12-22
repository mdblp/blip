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

import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getTranslation } from '../../utils/i18n'

const checkCardLine = (card: HTMLElement, dataTestId: string, expectedLabel: string, expectedValue: string): void => {
  const value = within(card).getByTestId(`${dataTestId}-value`)
  expect(within(value.closest('li')).getByText(expectedLabel)).toBeVisible()
  expect(value).toHaveTextContent(expectedValue)
}

export const checkClickViewMoreInformationMobile = async (): Promise<void> => {
  const viewMoreInformation = within(screen.getByTestId('patient-profile-overview-section-information'))
  await userEvent.click(viewMoreInformation.getByText('View more'))
  expect(await screen.findByTestId('patient-information-card')).toBeVisible()
}

export const checkPatientInformationCardMobile = (): void => {
  const card = screen.getByTestId('patient-information-card')
  expect(within(card).getByText('Groby Patient1')).toBeVisible()
  checkCardLine(card, 'patient-profile', getTranslation('patient-profile'), getTranslation('range-profile-type-1-and-2'))
  checkCardLine(card, 'date-of-birth', getTranslation('date-of-birth'), 'Jan 1, 1980')
  checkCardLine(card, 'gender', getTranslation('gender'), 'Female')
  checkCardLine(card, 'weight', getTranslation('WEIGHT'), '70 Kg')
  checkCardLine(card, 'height', getTranslation('HEIGHT'), '170 cm')
  checkCardLine(card, 'email', getTranslation('email'), 'patient1@diabeloop.fr')
  checkCardLine(card, 'equipment-date', getTranslation('equipment-date'), 'N/A')
  checkCardLine(card, 'hba1c', getTranslation('hba1c'), 'fakeA1cValue% (May 26, 2023)')
  checkCardLine(card, 'glycemia-units', getTranslation('glycemia-units'), 'mg/dL')
  checkCardLine(card, 'insulin-type', getTranslation('INSULIN_TYPE'), 'Novorapid® U100')
}

export const checkPatientAdditionalInformationCardMobile = (): void => {
  const card = screen.getByTestId('patient-additional-information-card')
  expect(within(card).getByText(getTranslation('additional-information'))).toBeVisible()
  checkCardLine(card, 'drug-treatment', getTranslation('drug-treatment-other-than-insulin'), 'N/A')
  checkCardLine(card, 'profession', getTranslation('profession'), 'Pescador')
  checkCardLine(card, 'diet', getTranslation('diet'), getTranslation('gluten-free'))
  checkCardLine(card, 'hobby', getTranslation('hobby'), 'eating burger')
  expect(within(card).getByTestId('physical-activity-heading')).toHaveTextContent(getTranslation('physical-activity'))
  checkCardLine(card, 'physical-activity', getTranslation('physical-activity'), 'Running')
  checkCardLine(card, 'physical-activity-duration', getTranslation('duration-per-week-mobile'), `2 ${getTranslation('hours')}`)
  checkCardLine(card, 'open-comments', getTranslation('open-comments'), 'N/A')
  expect(screen.queryByTestId('additional-patient-profile-save')).not.toBeInTheDocument()
}

export const checkPatientAdditionalInformationFormMobile = (): void => {
  expect(screen.queryByTestId('patient-additional-information-card')).not.toBeInTheDocument()
  expect(screen.getByText(getTranslation('additional-information'))).toBeVisible()
  expect(screen.getByTestId('additional-information-status-disclamer-label')).toBeVisible()
  expect(screen.getByTestId('additional-patient-profile-drug-treatment')).toBeVisible()
  expect(screen.getByTestId('additional-patient-profile-open-comments')).toBeVisible()
  expect(screen.getByTestId('additional-patient-profile-save')).toBeVisible()

  // The DOM order must match the mobile layout, so that keyboard focus and screen readers follow it
  const fieldsInDomOrder = Array.from(document.querySelectorAll('[data-testid^="additional-patient-profile-"]'))
    .map((field) => field.getAttribute('data-testid'))
  expect(fieldsInDomOrder).toEqual([
    'additional-patient-profile-drug-treatment',
    'additional-patient-profile-diet',
    'additional-patient-profile-profession',
    'additional-patient-profile-hobby',
    'additional-patient-profile-physical-activity',
    'additional-patient-profile-physical-activity-duration',
    'additional-patient-profile-open-comments',
    'additional-patient-profile-save'
  ])
}
