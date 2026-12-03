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

import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { patient1Id, patient1Info, patientWithMmolId } from '../data/patient.api.data'
import { Unit } from 'medical-domain'
import PatientApi from '../../../lib/patient/patient.api'
import { buildTeamThree, myThirdTeamId } from '../mock/team.api.mock'
import TeamApi from '../../../lib/team/team.api'
import { UserInviteStatus } from '../../../lib/team/models/enums/user-invite-status.enum'
import { getTranslation } from '../../utils/i18n'

export const checkMonitoringAlertsLinkToTargetAndAlerts = async (): Promise<void> => {
  const configureMonitoringAlertsButton = await screen.findByLabelText('Configure monitoring alerts')
  await userEvent.click(configureMonitoringAlertsButton)

  const menuButton = within(screen.getByTestId('patient-profile-view-menu')).getByText(getTranslation('alerts'))
  await userEvent.click(menuButton)

  const alertsContent = screen.getByTestId('alerts-container')
  expect(alertsContent).toHaveTextContent(getTranslation('monitoring-alerts'))
  expect(alertsContent).toHaveTextContent('Monitoring alertsSet manually each value or apply care team values.')
}

export const checkContentForPatientMmol = async (): Promise<void> => {
  const monitoringAlertsSection = screen.getByTestId('monitoring-alerts-configuration-section')

  expect(monitoringAlertsSection).toHaveTextContent('Time away from target rangeGlycemic targetMinimummmol/L​Maximummmol/L​Event trigger thresholdTime spent off target5%')
  expect(monitoringAlertsSection).toHaveTextContent('HyperglycemiaHyperglycemia thresholdHyperglycemia abovemmol/L​Event trigger thresholdTime spent in hyperglycemia25% (default)')
  expect(monitoringAlertsSection).toHaveTextContent('HypoglycemiaHypoglycemia thresholdHypoglycemia belowmmol/L​Event trigger thresholdTime spent in hypoglycemia10%')
  expect(monitoringAlertsSection).toHaveTextContent('Data not transmittedEvent trigger thresholdTime spent without uploaded data15%​Save')
}

export const checkMonitoringAlertsParametersTeamAdmin = async (): Promise<void> => {
  jest.spyOn(TeamApi, 'editTeam').mockResolvedValue(undefined)

  const menu = await screen.findByTestId('care-team-settings-menu')
  const monitoringAlertsConfigurationMenuItem = within(menu).getByText('Monitoring alerts')
  await userEvent.click(monitoringAlertsConfigurationMenuItem)

  const monitoringAlertsParameters = await screen.findByTestId('team-monitoring-alerts-configuration')
  expect(monitoringAlertsParameters).toHaveTextContent('Monitoring alerts configurationTime away from target rangeGlycemic targetMinimummg/dL​Maximummg/dL​Event trigger thresholdTime spent off target5%')
  expect(monitoringAlertsParameters).toHaveTextContent('HyperglycemiaHyperglycemia thresholdHyperglycemia abovemg/dL​Event trigger thresholdTime spent in hyperglycemia25% (default)')
  expect(monitoringAlertsParameters).toHaveTextContent('HypoglycemiaHypoglycemia thresholdHypoglycemia belowmg/dL​Event trigger thresholdTime spent in hypoglycemia10%')
  expect(monitoringAlertsParameters).toHaveTextContent('Data not transmittedEvent trigger thresholdTime spent without uploaded data15%​Save')

  const lowBgInput = within(monitoringAlertsParameters).getByRole('spinbutton', { name: 'Low blood glucose input' })
  const highBgInput = within(monitoringAlertsParameters).getByRole('spinbutton', { name: 'High blood glucose input' })
  const veryLowBgInput = within(monitoringAlertsParameters).getByRole('spinbutton', { name: 'Very low blood glucose input' })
  const veryHighBgInput = within(monitoringAlertsParameters).getByRole('spinbutton', { name: 'Very high blood glucose input' })

  const outOfRangeThreshold = within(monitoringAlertsParameters).getByTestId('basic-dropdown-out-of-range-selector')
  const hypoThreshold = within(monitoringAlertsParameters).getByTestId('basic-dropdown-hypo-threshold-selector')
  const hyperThreshold = within(monitoringAlertsParameters).getByTestId('basic-dropdown-hyper-threshold-selector')
  const nonDataTxThreshold = within(monitoringAlertsParameters).getByTestId('basic-dropdown-non-data-selector')

  expect(lowBgInput).not.toBeDisabled()
  expect(highBgInput).not.toBeDisabled()
  expect(veryLowBgInput).not.toBeDisabled()
  expect(veryHighBgInput).not.toBeDisabled()
  expect(outOfRangeThreshold).not.toHaveClass('Mui-disabled')
  expect(hypoThreshold).not.toHaveClass('Mui-disabled')
  expect(hyperThreshold).not.toHaveClass('Mui-disabled')
  expect(nonDataTxThreshold).not.toHaveClass('Mui-disabled')

  const saveButton = within(monitoringAlertsParameters).getByRole('button', { name: 'Save' })
  expect(saveButton).toBeDisabled() // It should be disabled as no values have been changed yet

  await userEvent.clear(lowBgInput)
  await userEvent.type(lowBgInput, '51')
  expect(saveButton).not.toBeDisabled()

  await userEvent.click(saveButton)

  const thirdTeam = buildTeamThree()
  thirdTeam.monitoringAlertsParameters.lowBg = 51
  expect(TeamApi.editTeam).toHaveBeenCalledWith(thirdTeam)
}

export const checkMonitoringAlertsParametersTeamMember = async (): Promise<void> => {
  const menu = await screen.findByTestId('care-team-settings-menu')
  const monitoringAlertsConfigurationMenuItem = within(menu).getByText('Monitoring alerts')
  await userEvent.click(monitoringAlertsConfigurationMenuItem)

  const monitoringAlertsParameters = within(await screen.findByTestId('team-monitoring-alerts-configuration'))
  const lowBgInput = monitoringAlertsParameters.getByRole('spinbutton', { name: 'Low blood glucose input' })
  const highBgInput = monitoringAlertsParameters.getByRole('spinbutton', { name: 'High blood glucose input' })
  const veryLowBgInput = monitoringAlertsParameters.getByRole('spinbutton', { name: 'Very low blood glucose input' })
  const veryHighBgInput = monitoringAlertsParameters.getByRole('spinbutton', { name: 'Very high blood glucose input' })

  const outOfRangeThreshold = monitoringAlertsParameters.getByTestId('basic-dropdown-out-of-range-selector')
  const hypoThreshold = monitoringAlertsParameters.getByTestId('basic-dropdown-hypo-threshold-selector')
  const hyperThreshold = monitoringAlertsParameters.getByTestId('basic-dropdown-hyper-threshold-selector')
  const nonDataTxThreshold = monitoringAlertsParameters.getByTestId('basic-dropdown-non-data-selector')

  expect(lowBgInput).toBeDisabled()
  expect(highBgInput).toBeDisabled()
  expect(veryLowBgInput).toBeDisabled()
  expect(veryHighBgInput).toBeDisabled()
  expect(outOfRangeThreshold).toHaveClass('Mui-disabled')
  expect(hypoThreshold).toHaveClass('Mui-disabled')
  expect(hyperThreshold).toHaveClass('Mui-disabled')
  expect(nonDataTxThreshold).toHaveClass('Mui-disabled')

  const saveButton = monitoringAlertsParameters.queryByRole('button', { name: 'Save' })
  expect(saveButton).not.toBeInTheDocument()
}

export const checkSaveButtonForMmolForPatient = async (): Promise<void> => {
  const monitoringAlertsSection = within(screen.getByTestId('monitoring-alerts-configuration-section'))

  const lowBgInput = monitoringAlertsSection.getByRole('spinbutton', { name: 'Low blood glucose input' })
  const highBgInput = monitoringAlertsSection.getByRole('spinbutton', { name: 'High blood glucose input' })
  const veryLowBgInput = monitoringAlertsSection.getByRole('spinbutton', { name: 'Very low blood glucose input' })
  const veryHighBgInput = monitoringAlertsSection.getByRole('spinbutton', { name: 'Very high blood glucose input' })
  const outOfRangeThreshold = monitoringAlertsSection.getByTestId('basic-dropdown-out-of-range-selector')
  const hypoThreshold = monitoringAlertsSection.getByTestId('basic-dropdown-hypo-threshold-selector')
  const hyperThreshold = monitoringAlertsSection.getByTestId('basic-dropdown-hyper-threshold-selector')
  const nonDataTxThreshold = monitoringAlertsSection.getByTestId('basic-dropdown-non-data-selector')
  const saveButton = monitoringAlertsSection.getByTestId('monitoring-alert-config-save')

  expect(within(monitoringAlertsSection.getByTestId('low-bg-text-field-id')).getByText('mmol/L')).toBeVisible()
  expect(within(monitoringAlertsSection.getByTestId('high-bg-text-field-id')).getByText('mmol/L')).toBeVisible()
  expect(within(monitoringAlertsSection.getByTestId('very-low-bg-text-field-id')).getByText('mmol/L')).toBeVisible()
  expect(lowBgInput).toHaveValue(3)
  expect(highBgInput).toHaveValue(7.8)
  expect(veryLowBgInput).toHaveValue(2.2)
  expect(veryHighBgInput).toHaveValue(13.9)
  expect(within(outOfRangeThreshold).getByRole('combobox')).toHaveTextContent('5%')
  expect(within(hypoThreshold).getByRole('combobox')).toHaveTextContent('10%')
  expect(within(hyperThreshold).getByRole('combobox')).toHaveTextContent('25%')
  expect(within(nonDataTxThreshold).getByRole('combobox')).toHaveTextContent('15%')

  expect(saveButton).toBeDisabled() // No value has been changed, button should be disabled

  await userEvent.clear(lowBgInput)
  await userEvent.type(lowBgInput, '4.8')
  expect(saveButton).toBeEnabled()

  await userEvent.clear(lowBgInput)
  await userEvent.type(lowBgInput, '3.55')
  expect(within(monitoringAlertsSection.getByTestId('low-bg-text-field-id')).getByText('Value must be a number')).toBeInTheDocument()
  expect(saveButton).toBeDisabled()
  await userEvent.clear(lowBgInput)
  await userEvent.type(lowBgInput, '4.8')
  expect(saveButton).toBeEnabled()

  await userEvent.clear(highBgInput)
  await userEvent.type(highBgInput, '8.55')
  expect(within(monitoringAlertsSection.getByTestId('high-bg-text-field-id')).getByText('Value must be a number')).toBeInTheDocument()
  expect(saveButton).toBeDisabled()
  await userEvent.clear(highBgInput)
  await userEvent.type(highBgInput, '8.8')
  expect(saveButton).toBeEnabled()

  await userEvent.clear(veryLowBgInput)
  await userEvent.type(veryLowBgInput, '3.55')
  expect(within(monitoringAlertsSection.getByTestId('very-low-bg-text-field-id')).getByText('Value must be a number')).toBeInTheDocument()
  expect(saveButton).toBeDisabled()
  await userEvent.clear(veryLowBgInput)
  await userEvent.type(veryLowBgInput, '3.2')
  expect(saveButton).toBeEnabled()

  const dropDownOutRange = within(monitoringAlertsSection.getByTestId('dropdown-out-of-range'))
  fireEvent.mouseDown(dropDownOutRange.getByRole('combobox'))
  fireEvent.click(screen.getByRole('option', { name: '15%' }))

  const dropDownHypo = within(monitoringAlertsSection.getByTestId('dropdown-hypo'))
  fireEvent.mouseDown(dropDownHypo.getByRole('combobox'))
  fireEvent.click(screen.getByRole('option', { name: '20%' }))

  const dropDownHyper = within(monitoringAlertsSection.getByTestId('dropdown-hyper'))
  fireEvent.mouseDown(dropDownHyper.getByRole('combobox'))
  fireEvent.click(screen.getByRole('option', { name: '15%' }))

  const dropDownNonData = within(monitoringAlertsSection.getByTestId('dropdown-nonData'))
  fireEvent.mouseDown(dropDownNonData.getByRole('combobox'))
  fireEvent.click(screen.getByRole('option', { name: '40%' }))

  await userEvent.click(saveButton)

  const expectedMonitoringAlertsParameters = {
    bgUnit: Unit.MmolPerLiter,
    lowBg: 4.8,
    highBg: 8.8,
    veryLowBg: 3.2,
    veryHighBg: 13.9,
    outOfRangeThreshold: 15,
    hypoThreshold: 20,
    hyperThreshold: 15,
    nonDataTxThreshold: 40
  }
  expect(PatientApi.updatePatientAlerts).toHaveBeenCalledWith(myThirdTeamId, patientWithMmolId, expectedMonitoringAlertsParameters)
  expect(screen.getByText('Patient update succeeded')).toBeVisible()
}

export const checkDiscardButtonForPatient = async (): Promise<void> => {
  const monitoringAlertsSection = within(screen.getByTestId('monitoring-alerts-configuration-section'))

  const lowBgInput = monitoringAlertsSection.getByRole('spinbutton', { name: 'Low blood glucose input' })
  const highBgInput = monitoringAlertsSection.getByRole('spinbutton', { name: 'High blood glucose input' })
  const veryLowBgInput = monitoringAlertsSection.getByRole('spinbutton', { name: 'Very low blood glucose input' })
  const outOfRangeThreshold = monitoringAlertsSection.getByTestId('basic-dropdown-out-of-range-selector')
  const hypoThreshold = monitoringAlertsSection.getByTestId('basic-dropdown-hypo-threshold-selector')
  const nonDataTxThreshold = monitoringAlertsSection.getByTestId('basic-dropdown-non-data-selector')

  expect(within(monitoringAlertsSection.getByTestId('low-bg-text-field-id')).getByText('mmol/L')).toBeVisible()
  expect(within(monitoringAlertsSection.getByTestId('high-bg-text-field-id')).getByText('mmol/L')).toBeVisible()
  expect(within(monitoringAlertsSection.getByTestId('very-low-bg-text-field-id')).getByText('mmol/L')).toBeVisible()
  expect(lowBgInput).toHaveValue(3)
  expect(highBgInput).toHaveValue(7.8)
  expect(veryLowBgInput).toHaveValue(2.2)
  expect(within(outOfRangeThreshold).getByRole('combobox')).toHaveTextContent('5%')
  expect(within(hypoThreshold).getByRole('combobox')).toHaveTextContent('10%')
  expect(within(nonDataTxThreshold).getByRole('combobox')).toHaveTextContent('15%')
  expect(monitoringAlertsSection.queryByRole('button', { name: 'Discard changes' })).not.toBeInTheDocument()
  expect(monitoringAlertsSection.queryByRole('button', { name: 'Apply care team values' })).toBeEnabled()

  await userEvent.clear(lowBgInput)
  await userEvent.type(lowBgInput, '3.55')
  expect(within(monitoringAlertsSection.getByTestId('low-bg-text-field-id')).getByText('Value must be a number')).toBeInTheDocument()
  await userEvent.clear(lowBgInput)
  await userEvent.type(lowBgInput, '4.8')

  await userEvent.clear(highBgInput)
  await userEvent.type(highBgInput, '8.55')
  expect(within(monitoringAlertsSection.getByTestId('high-bg-text-field-id')).getByText('Value must be a number')).toBeInTheDocument()
  await userEvent.clear(highBgInput)
  await userEvent.type(highBgInput, '8.8')

  await userEvent.clear(veryLowBgInput)
  await userEvent.type(veryLowBgInput, '3.55')
  expect(within(monitoringAlertsSection.getByTestId('very-low-bg-text-field-id')).getByText('Value must be a number')).toBeInTheDocument()
  await userEvent.clear(veryLowBgInput)
  await userEvent.type(veryLowBgInput, '3.2')

  const dropDownOutRange = within(monitoringAlertsSection.getByTestId('dropdown-out-of-range'))
  fireEvent.mouseDown(dropDownOutRange.getByRole('combobox'))
  fireEvent.click(screen.getByRole('option', { name: '15%' }))

  const dropDownHypo = within(monitoringAlertsSection.getByTestId('dropdown-hypo'))
  fireEvent.mouseDown(dropDownHypo.getByRole('combobox'))
  fireEvent.click(screen.getByRole('option', { name: '20%' }))

  const dropDownNonData = within(monitoringAlertsSection.getByTestId('dropdown-nonData'))
  fireEvent.mouseDown(dropDownNonData.getByRole('combobox'))
  fireEvent.click(screen.getByRole('option', { name: '40%' }))

  expect(monitoringAlertsSection.getByTestId('monitoring-alerts-patient-status-label')).toHaveTextContent(getTranslation('custom-values-entered'))
  const discardButton = monitoringAlertsSection.getByRole('button', { name: 'Discard changes' })
  await userEvent.click(discardButton)

  expect(lowBgInput).toHaveValue(3)
  expect(highBgInput).toHaveValue(7.8)
  expect(veryLowBgInput).toHaveValue(2.2)
  expect(within(outOfRangeThreshold).getByRole('combobox')).toHaveTextContent('5%')
  expect(within(hypoThreshold).getByRole('combobox')).toHaveTextContent('10%')
  expect(within(nonDataTxThreshold).getByRole('combobox')).toHaveTextContent('15%')
  expect(monitoringAlertsSection.queryByRole('button', { name: 'Apply care team values' })).toBeEnabled()
  expect(monitoringAlertsSection.queryByRole('button', { name: 'Discard changes' })).not.toBeInTheDocument()
}

export const checkTeamValuesButtonMgdl = async (): Promise<void> => {
  const monitoringAlertsSection = screen.getByTestId('monitoring-alerts-configuration-section')

  expect(monitoringAlertsSection).toHaveTextContent('Time away from target rangeGlycemic targetMinimummg/dL​Maximummg/dL​Event trigger thresholdTime spent off target5%')
  expect(monitoringAlertsSection).toHaveTextContent('HyperglycemiaHyperglycemia thresholdHyperglycemia abovemg/dL​Event trigger thresholdTime spent in hyperglycemia25% (default)')
  expect(monitoringAlertsSection).toHaveTextContent('Hypoglycemia thresholdHypoglycemia belowmg/dL​Event trigger thresholdTime spent in hypoglycemia10%')
  expect(monitoringAlertsSection).toHaveTextContent('Data not transmittedEvent trigger thresholdTime spent without uploaded data15%​Save')

  const saveButton = screen.getByRole('button', { name: 'Save' })
  const careTeamValuesButton = screen.getByRole('button', { name: 'Apply care team values' })
  expect(saveButton).toBeDisabled()

  await userEvent.click(careTeamValuesButton)
  expect(saveButton).toBeEnabled()
  expect(monitoringAlertsSection).toHaveTextContent('Time away from target rangeGlycemic targetMinimummg/dL​Maximummg/dL​Event trigger thresholdTime spent off target5%')
  expect(monitoringAlertsSection).toHaveTextContent('HyperglycemiaHyperglycemia thresholdHyperglycemia abovemg/dL​Event trigger thresholdTime spent in hyperglycemia25% (default)')
  expect(monitoringAlertsSection).toHaveTextContent('HypoglycemiaHypoglycemia thresholdHypoglycemia belowmg/dL​Event trigger thresholdTime spent in hypoglycemia10%')
  expect(monitoringAlertsSection).toHaveTextContent('Data not transmittedEvent trigger thresholdTime spent without uploaded data15%​Discard changesSave')
  expect(screen.getByText('The care team values have been entered. Please save the changes.')).toBeVisible()

  jest.spyOn(PatientApi, 'deletePatientAlerts').mockReturnValueOnce(null)
  jest.spyOn(PatientApi, 'getPatientsForHcp').mockResolvedValueOnce([{
    ...patient1Info,
    isUsingTeamAlertParameters: true,
    invitationStatus: UserInviteStatus.Accepted
  }])

  await userEvent.click(saveButton)
  expect(PatientApi.deletePatientAlerts).toHaveBeenCalledWith(myThirdTeamId, patient1Id)
  expect(monitoringAlertsSection).toHaveTextContent('Care team values applied ✔')
  expect(monitoringAlertsSection).toHaveTextContent('Time away from target rangeGlycemic targetMinimummg/dL​Maximummg/dL​Event trigger thresholdTime spent off target5%')
  expect(monitoringAlertsSection).toHaveTextContent('HyperglycemiaHyperglycemia thresholdHyperglycemia abovemg/dL​Event trigger thresholdTime spent in hyperglycemia25% (default)')
  expect(monitoringAlertsSection).toHaveTextContent('HypoglycemiaHypoglycemia thresholdHypoglycemia belowmg/dL​Event trigger thresholdTime spent in hypoglycemia10%')
  expect(monitoringAlertsSection).toHaveTextContent('Data not transmittedEvent trigger thresholdTime spent without uploaded data15%​Save')
}

export const checkUnsavedChangesOnNavigation = async (): Promise<void> => {
  const monitoringAlertsSection = screen.getByTestId('monitoring-alerts-configuration-section')

  expect(monitoringAlertsSection).toHaveTextContent('Time away from target rangeGlycemic targetMinimummg/dL​Maximummg/dL​Event trigger thresholdTime spent off target5%')
  expect(monitoringAlertsSection).toHaveTextContent('HyperglycemiaHyperglycemia thresholdHyperglycemia abovemg/dL​Event trigger thresholdTime spent in hyperglycemia25% (default)')
  expect(monitoringAlertsSection).toHaveTextContent('HypoglycemiaHypoglycemia thresholdHypoglycemia belowmg/dL​Event trigger thresholdTime spent in hypoglycemia10%')
  expect(monitoringAlertsSection).toHaveTextContent('Data not transmittedEvent trigger thresholdTime spent without uploaded data15%​Save')

  const saveButton = screen.getByRole('button', { name: 'Save' })
  expect(saveButton).toBeDisabled()

  const careTeamValuesButton = screen.getByRole('button', { name: 'Apply care team values' })
  await userEvent.click(careTeamValuesButton)
  expect(saveButton).toBeEnabled()

  // Attempt to navigate to the Range section
  const rangeMenuButton = within(screen.getByTestId('patient-profile-view-menu')).getByText(getTranslation('range'))
  await userEvent.click(rangeMenuButton)

  // Verify that the unsaved changes dialog appears
  const dialog = screen.getByTestId('confirm-dialog')
  expect(dialog).toBeVisible()
  expect(dialog).toHaveTextContent(getTranslation('close-without-saving'))
  expect(dialog).toHaveTextContent('This page has unsaved changes, they will be lost if you close without saving. Are you sure you want to leave ?')
}

interface LimitErrorMessagesCase {
  testId: string
  inputName: string
  invalidTypeValue: string
  invalidTypeMessage: string
  belowRangeValue: string
  aboveRangeValue: string
  rangeMessage: string
}

const checkLimitErrorMessages = async (section: HTMLElement, limitCase: LimitErrorMessagesCase): Promise<void> => {
  const input = within(section).getByRole('spinbutton', { name: limitCase.inputName })
  const textField = within(section.querySelector(`[data-testid="${limitCase.testId}"]`))

  await userEvent.clear(input)
  await userEvent.type(input, limitCase.invalidTypeValue)
  expect(textField.getByText(limitCase.invalidTypeMessage)).toBeInTheDocument()

  await userEvent.clear(input)
  await userEvent.type(input, limitCase.belowRangeValue)
  expect(textField.getByText(limitCase.rangeMessage)).toBeInTheDocument()

  await userEvent.clear(input)
  await userEvent.type(input, limitCase.aboveRangeValue)
  expect(textField.getByText(limitCase.rangeMessage)).toBeInTheDocument()
}

// Cases must run one after the other: user events act on the shared DOM
const checkLimitsErrorMessages = async (section: HTMLElement, cases: LimitErrorMessagesCase[]): Promise<void> => {
  await cases.reduce(
    async (previous, limitCase) => {
      await previous
      await checkLimitErrorMessages(section, limitCase)
    },
    Promise.resolve()
  )
}

// Expected messages are written in full on purpose: swapping the bounds of two limits must fail these tests.
export const checkLimitsErrorMessagesInMgdl = async (): Promise<void> => {
  const section = await screen.findByTestId('team-monitoring-alerts-configuration')
  await checkLimitsErrorMessages(section, [
    { testId: 'low-bg-text-field-id', inputName: 'Low blood glucose input', invalidTypeValue: '50.5', invalidTypeMessage: 'Value must be an integer', belowRangeValue: '49', aboveRangeValue: '101', rangeMessage: 'Enter a number between 50 and 100' },
    { testId: 'high-bg-text-field-id', inputName: 'High blood glucose input', invalidTypeValue: '140.5', invalidTypeMessage: 'Value must be an integer', belowRangeValue: '139', aboveRangeValue: '251', rangeMessage: 'Enter a number between 140 and 250' },
    { testId: 'very-low-bg-text-field-id', inputName: 'Very low blood glucose input', invalidTypeValue: '40.5', invalidTypeMessage: 'Value must be an integer', belowRangeValue: '39', aboveRangeValue: '91', rangeMessage: 'Enter a number between 40 and 90' },
    { testId: 'very-high-bg-text-field-id', inputName: 'Very high blood glucose input', invalidTypeValue: '180.5', invalidTypeMessage: 'Value must be an integer', belowRangeValue: '179', aboveRangeValue: '401', rangeMessage: 'Enter a number between 180 and 400' }
  ])
}

export const checkLimitsErrorMessagesInMmol = async (): Promise<void> => {
  const section = screen.getByTestId('monitoring-alerts-configuration-section')
  await checkLimitsErrorMessages(section, [
    { testId: 'low-bg-text-field-id', inputName: 'Low blood glucose input', invalidTypeValue: '3.55', invalidTypeMessage: 'Value must be a number', belowRangeValue: '2.7', aboveRangeValue: '5.7', rangeMessage: 'Enter a number between 2.8 and 5.6' },
    { testId: 'high-bg-text-field-id', inputName: 'High blood glucose input', invalidTypeValue: '8.55', invalidTypeMessage: 'Value must be a number', belowRangeValue: '7.7', aboveRangeValue: '14', rangeMessage: 'Enter a number between 7.8 and 13.9' },
    { testId: 'very-low-bg-text-field-id', inputName: 'Very low blood glucose input', invalidTypeValue: '3.55', invalidTypeMessage: 'Value must be a number', belowRangeValue: '2.1', aboveRangeValue: '5.1', rangeMessage: 'Enter a number between 2.2 and 5' },
    { testId: 'very-high-bg-text-field-id', inputName: 'Very high blood glucose input', invalidTypeValue: '13.55', invalidTypeMessage: 'Value must be a number', belowRangeValue: '9.9', aboveRangeValue: '22.3', rangeMessage: 'Enter a number between 10 and 22.2' }
  ])
}
