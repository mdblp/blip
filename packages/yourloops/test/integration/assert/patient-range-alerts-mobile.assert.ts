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

const checkFloatingLabel = (dataTestId: string, expectedLabel: string): void => {
  expect(within(screen.getByTestId(dataTestId)).getByText(expectedLabel, { selector: 'label' })).toBeVisible()
}

export const checkRangeSectionMobile = async (): Promise<void> => {
  const viewMoreRange = within(screen.getByTestId('patient-profile-overview-section-range'))
  await userEvent.click(viewMoreRange.getByText('View more'))
  const rangeSection = await screen.findByTestId('range-configuration-section')

  expect(within(screen.getByTestId('range-container')).getByText(getTranslation('range'))).toBeVisible()
  expect(within(rangeSection).getByText(getTranslation('range-description'))).toBeVisible()
  expect(within(rangeSection).getByText(getTranslation('range-profile-type-1-and-2'))).toBeVisible()
  expect(within(rangeSection).getByText(getTranslation('range-profile-custom'))).toBeVisible()
  expect(screen.queryByTestId('range-configuration-viz')).not.toBeInTheDocument()
  checkFloatingLabel('severe-hyperglycemia-field', getTranslation('range-severe-hyperglycemia'))
  checkFloatingLabel('hyperglycemia-field', getTranslation('range-hyperglycemia'))
  checkFloatingLabel('hypoglycemia-field', getTranslation('range-hypoglycemia'))
  checkFloatingLabel('severe-hypoglycemia-field', getTranslation('range-severe-hypoglycemia'))
  expect(screen.getByTestId('range-config-save')).toBeVisible()
  // Full width on mobile, like the save buttons of the other patient profile sections
  expect(screen.getByTestId('range-config-save')).toHaveClass('MuiButton-fullWidth')
}

export const checkAlertsSectionMobile = async (): Promise<void> => {
  const viewMoreAlerts = within(screen.getByTestId('patient-profile-overview-section-alerts'))
  await userEvent.click(viewMoreAlerts.getByText('View more'))
  const alertsSection = await screen.findByTestId('monitoring-alerts-configuration-section')

  expect(within(screen.getByTestId('alerts-container')).getByText(getTranslation('monitoring-alerts'))).toBeVisible()
  expect(within(alertsSection).getByText(getTranslation('monitoring-alerts-description'))).toBeVisible()
  expect(within(alertsSection).getByTestId('monitoring-alert-config-reset')).toBeVisible()
  checkFloatingLabel('low-bg-text-field-id', getTranslation('minimum'))
  checkFloatingLabel('high-bg-text-field-id', getTranslation('maximum'))
  checkFloatingLabel('dropdown-out-of-range', getTranslation('time-spent-off-target'))
  checkFloatingLabel('very-high-bg-text-field-id', getTranslation('hyperglycemia-above'))
  checkFloatingLabel('dropdown-hyper', getTranslation('time-spent-hyperglycemia'))
  checkFloatingLabel('very-low-bg-text-field-id', getTranslation('hypoglycemia-below'))
  checkFloatingLabel('dropdown-hypo', getTranslation('time-spent-hypoglycemia'))
  checkFloatingLabel('dropdown-nonData', getTranslation('time-spent-without-uploaded-data'))
  expect(within(alertsSection).getByTestId('monitoring-alert-config-save')).toBeVisible()
}
