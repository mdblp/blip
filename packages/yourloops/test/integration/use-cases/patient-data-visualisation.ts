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

import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getTranslation } from '../../utils/i18n'
import {
  checkBolusAndGlucoseChartGuidelinesRecomputedAfterNewDayData,
  checkBolusChartYAxisForSmallBoluses,
  checkDailyStatsWidgetsTooltips,
  checkDailyTidelineContainerTooltipsDblg2,
  checkDailyTidelineContainerTooltipsDBLG2OrRecentSoftware,
  checkDailyTidelineContainerTooltipsMgdl,
  checkDailyTidelineContainerTooltipsMmolL,
  checkDailyTimeInRangeStatsWidgetsMgdl,
  checkDailyTimeInRangeStatsWidgetsMmolL,
  checkDailyViewAtMostRecentData,
  checkDailyViewChartFooterIsNotDisplayed,
  checkDailyViewChartMobileLayout,
  checkDailyViewChartsDblg1,
  checkDailyViewChartsDblg2,
  checkDailyViewMobileAlarmEventDrawers,
  checkDailyViewMobileBolusLegendDrawer,
  checkDailyViewMobileBasalDrawers,
  checkDailyViewTotalInsulinStatWidget,
  checkDailyViewMobileBolusDrawers,
  checkDailyViewMobileCbgTouchTooltip,
  checkDailyViewNarrowWindowCbgTooltip,
  checkDailyViewMobileCalendarSelection,
  checkDailyViewMobileConfidentialMode,
  checkDailyViewMobileDateBeyondMostRecent,
  checkDailyViewMobileAutoMealDrawer,
  checkDailyViewMobileEventsSuperpositionDrawer,
  checkDailyViewMobileIobDrawer,
  checkDailyViewMobileNavigation,
  checkDailyViewMobileNightModeDrawer,
  checkDailyViewMobileNote,
  checkDailyViewMobileParameterDrawer,
  checkDailyViewMobilePhysicalActivityDrawers,
  checkDailyViewMobileRescueCarbsDrawers,
  checkDailyViewMobileReservoirChangeDrawer,
  checkDailyViewMobileSmbgDrawer,
  checkDailyViewMobileTimeChangeDrawers,
  checkDailyViewMobileWarmUpDrawers,
  checkDailyViewMobileZenModeDrawers,
  checkDailyViewMobileStats,
  checkDailyViewMobileSwipe,
  checkDailyViewPoolBackgroundMobile,
  checkDailyViewXAxisMobile,
  checkDailyViewXAxisMobileTimezoneChange,
  checkDailyViewXAxisMobileVisibleTicks,
  checkEventsSuperposition,
  checkGlucoseChartYAxis,
  checkTotalCarbsStatContent,
  checkDailyViewMobileStatTooltipOnTap
} from '../assert/daily-view.assert'
import {
  checkDeviceUsageWidget,
  checkDeviceUsageWidgetNoData,
  checkDeviceUsageWidgetWithTwoWeeksOldData
} from '../assert/device-usage.assert'
import { checkPatientDashboardLayout, type PatientDashboardLayoutParams } from '../assert/layout.assert'
import {
  checkEmptyMedicalFilesWidgetForHcp,
  checkEmptyMedicalFilesWidgetForPatient
} from '../assert/medical-widget.assert'
import { checkMonitoringAlertsCard, checkMonitoringAlertsCardNoData } from '../assert/monitoring-alerts.assert'
import {
  checkNoteAddCommentFailure,
  checkNoteAddCommentSuccess,
  checkNoteCommentEditContent,
  checkNoteCommentEditSuccess,
  checkNoteCreateContent,
  checkNoteCreateFailure,
  checkNoteCreateFromChartBackground,
  checkNoteCreateSuccess,
  checkNoteEditContent,
  checkNoteEditFailure,
  checkNoteEditSuccess,
  checkNoteView
} from '../assert/notes.assert'
import { checkPatientNavBarForCaregiver, checkPatientNavBarForPatient } from '../assert/patient-nav-bar.assert'
import {
  checkPatientStatistics,
  checkPatientStatisticsNoData,
  checkPatientStatisticsTrendsView,
  checkPatientStatisticsTrendsViewNoMonday,
  checkPatientStatisticsWithTwoWeeksOldData
} from '../assert/patient-statistics.assert'
import { checkShowParametersButtonIsNotDisplayed } from '../assert/show-parameters.assert'
import {
  checkAverageGlucoseStatWidget,
  checkStandardDeviationStatWidget,
  checkTimeInRangeStatsTitle
} from '../assert/stats.assert'
import { checkTrendsStatsWidgetsTooltips } from '../assert/trends-view.assert'
import { type Router } from '../models/router.model'

export const testDashboardDataVisualisationForHcp = async (patientDashboardLayoutParams: PatientDashboardLayoutParams) => {
  await checkPatientDashboardLayout(patientDashboardLayoutParams)
  await checkPatientStatistics()
  await checkDeviceUsageWidget(false)
  await checkMonitoringAlertsCard()
}

export const testDashboardDataVisualisationNoDataForHcp = async () => {
  await checkMonitoringAlertsCardNoData()
}

export const testDashboardDataVisualisationForPatientOrPrivateTeam = async (patientDashboardLayoutParams: PatientDashboardLayoutParams): Promise<void> => {
  await checkPatientDashboardLayout(patientDashboardLayoutParams)
  await checkPatientStatistics()
  await checkDeviceUsageWidget(false)
}

export const testDashboardDataVisualisationSixteenDaysOldData = async () => {
  await checkPatientStatisticsWithTwoWeeksOldData()
}

export const testDashboardDataVisualisationTwoWeeksOldData = async () => {
  await checkPatientStatisticsWithTwoWeeksOldData()
  await checkDeviceUsageWidgetWithTwoWeeksOldData(false)
}

export const testDashboardDataVisualisationPrivateTeamNoData = async (patientDashboardLayoutParams: PatientDashboardLayoutParams, showDownloadButton = true) => {
  await checkPatientDashboardLayout(patientDashboardLayoutParams)
  await checkPatientStatisticsNoData()
  await checkDeviceUsageWidgetNoData(showDownloadButton)
}

export const testTrendsDataVisualisationForHCP = async () => {
  await checkPatientStatisticsTrendsView()
  await checkTrendsStatsWidgetsTooltips()
}

export const testPatientNavBarForPatient = async () => {
  await checkPatientNavBarForPatient()
}
export const testPatientNavBarForCaregiver = async () => {
  await checkPatientNavBarForCaregiver()
}

export const testEmptyMedicalFilesWidgetForPatient = async () => {
  await checkEmptyMedicalFilesWidgetForPatient()
}

export const testEmptyMedicalFilesWidgetForHcp = async () => {
  await checkEmptyMedicalFilesWidgetForHcp()
}

export const testDailyViewTooltipsAndValuesMgdl = async (nowDate: Date) => {
  await checkTotalCarbsStatContent()

  // Check the tooltips and data on the chart
  await checkDailyTidelineContainerTooltipsMgdl()
  await checkDailyStatsWidgetsTooltips()
  await checkEventsSuperposition()
  await checkNotes(nowDate)

  // Check the time in range stats widgets
  await checkDailyTimeInRangeStatsWidgetsMgdl()
  await checkTimeInRangeStatsTitle()

  await checkAverageGlucoseStatWidget('Avg. Glucose (CGM)mg/dL101')
  await checkStandardDeviationStatWidget('Standard Deviation (22-180)mg/dL79')
  await checkDailyViewTotalInsulinStatWidget()
}

export const testDailyViewChartsDblg1 = () => {
  checkDailyViewChartsDblg1()
}

export const testDailyViewChartMobile = async (router: Router) => {
  await checkDailyViewChartMobileLayout()
  checkShowParametersButtonIsNotDisplayed()
  checkDailyViewChartFooterIsNotDisplayed()
  checkDailyViewXAxisMobile()
  checkDailyViewXAxisMobileVisibleTicks()
  checkDailyViewPoolBackgroundMobile()
  checkDailyViewAtMostRecentData()
  await checkDailyViewMobileSwipe(router)
  await checkDailyViewMobileStats(router)
  await checkDailyViewMobileNavigation(router)
  await checkDailyViewMobileCalendarSelection(router)
}

export const testDailyViewMobileDateBeyondMostRecent = async (router: Router) => {
  await checkDailyViewChartMobileLayout()
  await checkDailyViewMobileDateBeyondMostRecent(router)
}

export const testDailyViewMobileDrawers = async () => {
  await checkDailyViewChartMobileLayout()
  await checkDailyViewMobileNightModeDrawer()
  await checkDailyViewMobileWarmUpDrawers()
  await checkDailyViewMobileReservoirChangeDrawer()
  await checkDailyViewMobileZenModeDrawers()
  await checkDailyViewMobileParameterDrawer()
  await checkDailyViewMobilePhysicalActivityDrawers()
  await checkDailyViewMobileAlarmEventDrawers()
  await checkDailyViewMobileBolusDrawers()
  await checkDailyViewMobileAutoMealDrawer()
  await checkDailyViewMobileRescueCarbsDrawers()
  await checkDailyViewMobileBolusLegendDrawer()
  await checkDailyViewMobileSmbgDrawer()
  await checkDailyViewMobileIobDrawer()
  await checkDailyViewMobileBasalDrawers()
  await checkDailyViewMobileEventsSuperpositionDrawer()
  await checkDailyViewMobileNote()
  await checkDailyViewMobileConfidentialMode()
  await checkDailyViewMobileCbgTouchTooltip()
  await checkDailyViewMobileStatTooltipOnTap()
}

export const testDailyViewNarrowWindowWithMouse = async () => {
  await checkDailyViewChartMobileLayout()
  await checkDailyViewNarrowWindowCbgTooltip()
}

export const testDailyViewXAxisMobileTimezoneChange = async () => {
  await checkDailyViewChartMobileLayout()
  checkDailyViewXAxisMobileTimezoneChange()
  await checkDailyViewMobileTimeChangeDrawers()
}

export const testDailyViewChartsDblg2 = () => {
  checkDailyViewChartsDblg2()
}

export const testDailyViewTooltipsForDblg2 = async () => {
  await checkDailyTidelineContainerTooltipsDBLG2OrRecentSoftware()
  await checkDailyTidelineContainerTooltipsDblg2()
}

export const testDailyViewTooltipsForRecentSoftware = async () => {
  await checkDailyTidelineContainerTooltipsDBLG2OrRecentSoftware()
}

export const testDailyViewTooltipsAndValuesMmolL = async () => {
  await checkTotalCarbsStatContent()

  // Check the tooltips
  await checkDailyTidelineContainerTooltipsMmolL()
  await checkDailyStatsWidgetsTooltips()

  // Check the time in range stats widgets
  await checkDailyTimeInRangeStatsWidgetsMmolL()
  await checkTimeInRangeStatsTitle()

  await checkAverageGlucoseStatWidget('Avg. Glucose (CGM)mmol/L6')
  await checkStandardDeviationStatWidget('(2-10)mmol/L4')
}

export const testTrendsWeekDayFilter = async () => {
  // Start by asserting data before removing Mondays from the stats
  await checkPatientStatisticsTrendsView()
  // Deactivate Monday
  await userEvent.click(screen.getByTestId('day-filter-monday'))
  await checkPatientStatisticsTrendsViewNoMonday()
  // Reactivate Monday
  await userEvent.click(screen.getByTestId('day-filter-monday'))
}

export const testBolusAndGlucoseChartGuidelinesRecomputeOnDayChange = async () => {
  checkGlucoseChartYAxis()
  checkBolusChartYAxisForSmallBoluses()

  // Navigate to a day in year 2000, well outside the initially loaded ~2-week window,
  // so the app has to fetch new data for it
  await userEvent.click(screen.getByTestId('daily-chart-title-date'))
  await userEvent.click(screen.getByRole('button', { name: 'Select year' }))
  await userEvent.click(screen.getByRole('option', { name: '2000' }))
  await userEvent.click(screen.getByRole('button', { name: getTranslation('button-ok') }))

  await checkBolusAndGlucoseChartGuidelinesRecomputedAfterNewDayData()
}

export const testNotesFailure = async () => {
  await checkNoteCreateFailure()
  await checkNoteAddCommentFailure()
  await checkNoteEditFailure()
}

const checkNotes = async (date: Date) => {
  await checkNoteView(date)
  await checkNoteCreateContent()
  await checkNoteCreateFromChartBackground()
  await checkNoteEditContent()
  await checkNoteCommentEditContent()
  await checkNoteCreateSuccess()
  await checkNoteAddCommentSuccess()
  await checkNoteEditSuccess()
  await checkNoteCommentEditSuccess()
}
