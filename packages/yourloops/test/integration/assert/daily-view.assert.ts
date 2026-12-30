/*
 * Copyright (c) 2022-2026, Diabeloop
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

import { BoundFunctions, fireEvent, queries, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import moment from 'moment-timezone'
import { getTranslation } from '../../utils/i18n'
import { type Router } from '../models/router.model'
import {
  ALARM_EVENT_DANA_EMPTY_PUMP_BATTERY_ID,
  ALARM_EVENT_DANA_EMPTY_RESERVOIR_ID,
  ALARM_EVENT_DANA_INCOMPATIBLE_ACTIONS_ON_PUMP_ID,
  ALARM_EVENT_DANA_OCCLUSION_ID,
  ALARM_EVENT_G6_HYPERGLYCEMIA_ID,
  ALARM_EVENT_G6_HYPOGLYCEMIA_ID,
  ALARM_EVENT_G6_LONG_HYPERGLYCEMIA_ID,
  ALARM_EVENT_G6_SENSOR_SESSION_EXPIRED_ID,
  ALARM_EVENT_G6_URGENT_LOW_SOON_ID,
  ALARM_EVENT_G7_BRIEF_SENSOR_ISSUE,
  ALARM_EVENT_G7_GRACE_PERIOD_EXPIRED,
  ALARM_EVENT_G7_HYPERGLYCEMIA_ID,
  ALARM_EVENT_G7_HYPOGLYCEMIA_ID,
  ALARM_EVENT_G7_LONG_HYPERGLYCEMIA_ID,
  ALARM_EVENT_G7_SENSOR_FAILED_ID,
  ALARM_EVENT_G7_SENSOR_SESSION_EXPIRED_ID,
  ALARM_EVENT_G7_SIGNAL_LOSS_ID,
  ALARM_EVENT_G7_URGENT_LOW_SOON_ID,
  ALARM_EVENT_INSIGHT_EMPTY_INSULIN_CARTRIDGE_ID,
  ALARM_EVENT_INSIGHT_EMPTY_PUMP_BATTERY_ID,
  ALARM_EVENT_INSIGHT_HYPOGLYCEMIA_ID,
  ALARM_EVENT_INSIGHT_INCOMPATIBLE_ACTIONS_ON_PUMP_ID,
  ALARM_EVENT_INSIGHT_INSULIN_CARTRIDGE_EXPIRED_ID,
  ALARM_EVENT_INSIGHT_OCCLUSION_ID,
  ALARM_EVENT_KALEIDO_EMPTY_INSULIN_CARTRIDGE_ID,
  ALARM_EVENT_KALEIDO_EMPTY_PUMP_BATTERY_ID,
  ALARM_EVENT_KALEIDO_INSULIN_CARTRIDGE_EXPIRED_ID,
  ALARM_EVENT_KALEIDO_OCCLUSION_ID,
  ALARM_EVENT_LONG_HYPOGLYCEMIA_ID,
  ALARM_EVENT_MEDISAFE_EMPTY_PUMP_BATTERY_ID,
  ALARM_EVENT_MEDISAFE_EMPTY_RESERVOIR_ID,
  ALARM_EVENT_MEDISAFE_OCCLUSION_ID,
  ALARM_EVENT_NO_READINGS_HYPOGLYCEMIA_RISK_ID,
  ALARM_EVENT_SUDDEN_RISE_IN_GLYCEMIA_ID,
  BASAL_LOOP_MODE_OFF_ID,
  BASAL_LOOP_MODE_ON_ID,
  BASAL_MANUAL_ID,
  BASAL_TEMP_ID,
  BASAL_TIME_CHANGE_INITAL_TIME_ID,
  CARB_ID,
  CBG_ID,
  CONFIDENTIAL_MODE_ID,
  CORRECTION_BOLUS_ID,
  DUBLIN_TIMEZONE,
  AUTO_MEAL_BOLUS_ID,
  AUTO_MEAL_EVENT_ID,
  EVENT_SUPERPOSITION_ALARM_EVENT_MEDISAFE_OCCLUSION_ID,
  IOB_ID,
  MANUAL_BOLUS_ID,
  NIGHT_MODE_ID,
  NOTE_ID,
  PARAMETER_ID,
  PARIS_TIMEZONE,
  PEN_BOLUS_ID,
  PHYSICAL_ACTIVITY_CREATE_TIME,
  PHYSICAL_ACTIVITY_ID,
  PHYSICAL_ACTIVITY_UPDATE_TIME,
  PHYSICAL_ACTIVITY_WITHOUT_NAME_ID,
  PHYSICAL_ACTIVITY_WITHOUT_NAME_TIME,
  RESERVOIR_CHANGE_ID,
  SMBG_ID,
  WARMUP_01_ID,
  WARMUP_G7_ID,
  WIZARD_INPUT_TIME,
  WIZARD_LOW_OVERRIDE_ID,
  WIZARD_NEGATIVE_OVERRIDE_ID,
  WIZARD_NEGATIVE_OVERRIDE_INPUT_TIME,
  WIZARD_POSITIVE_OVERRIDE_ID,
  WIZARD_POSITIVE_OVERRIDE_INPUT_TIME,
  WIZARD_UMM_ID,
  WIZARD_UNDELIVERED_ID,
  WIZARD_UNDELIVERED_INPUT_TIME,
  WIZARD_WITHOUT_BOLUS_ID,
  ZEN_MODE_ID,
  ZEN_MODE_ID_WITH_GLY
} from '../mock/data.api.mock'
import { checkStatTooltip, checkStatTooltipOnTap, checkTotalInsulinStatWidget } from './stats.assert'
import { resizeElement } from '../mock/window-resizer.mock'

const TIME_IN_RANGE_TOOLTIP = 'Time In Range: Time spent in range, based on CGM readings.How we calculate this: (%) is the number of readings in range divided by all readings for this time period. (time) is 24 hours multiplied by % in range.'
const AVG_GLUCOSE_TOOLTIP = 'Avg. Glucose (CGM): All CGM glucose values added together, divided by the number of readings.'
const TOTAL_INSULIN_TOOLTIP = 'Total Delivered Insulin: All basal and bolus insulin delivery (in Units) added together.How we calculate this: (%) is the respective total of basal or bolus delivery divided by total insulin delivered for this time period.'
const TIME_IN_LOOP_MODE_TOOLTIP = 'Time In Loop Mode: Time spent in automated basal delivery.How we calculate this: (%) is the duration in loop mode ON or OFF divided by the total duration of basals for this time period. (time) is the estimated time in each mode.'
const TOTAL_CARBS_DECLARED_TOOLTIP = 'Total Carbs: All carb entries from meals or rescue carbs added together.Derived from 5 carb entries, including rescue carbs.'
const STANDARD_DEVIATION_TOOLTIP = 'SD (Standard Deviation): How far values are from the average.'
const CV_TOOLTIP = 'CV (Coefficient of Variation): The ratio of the standard deviation to the mean glucose. For any period greater than 1 day, we calculate the mean of daily CV.'
const MANUAL_BOLUS_TOOLTIP = 'Manual bolus: Total insulin dose delivered (in units) as a manual bolus, divided by the number of days in this view.In some cases, the need for a large number of manual boluses may suggest that the algorithm is not aggressive enough. Other signs that could confirm this include frequent hyperglycaemia and a difference of -10% between the “Total Daily Insulin” setting and the total daily insulin dose actually delivered.'
const RESCUE_CARBS_TOOLTIP = 'Rescue carbs: All rescue carb entries added together (recommended or taken spontaneously), then divided by the number of days in this view. Computed from 1 rescue carbs.In some cases, a significant amount of rescue carbs may indicate that the algorithm is too aggressive. Other signs that could confirm this hypothesis include frequent hypoglycaemia and a difference of more than 10% between the “Total Daily Insulin” setting and the total daily insulin dose actually delivered.'

const checkTidelineContainerElementTooltip = async (id: string, expectedTextContent: string) => {
  const element = screen.getByTestId(id)
  expect(element).toBeVisible()
  await userEvent.hover(element)
  const tooltip = screen.getByTestId('tooltip')
  expect(tooltip).toHaveTextContent(expectedTextContent)
  await userEvent.unhover(element)
}

export const checkDailyTidelineContainerTooltipsMgdl = async () => {
  expect(await screen.findByTestId(`poolBG_confidential_group_${CONFIDENTIAL_MODE_ID}`, {}, { timeout: 3000 })).toBeVisible() // This is used to wait for the container to be fully initialized
  await checkTidelineContainerElementTooltip(`poolBG_confidential_group_${CONFIDENTIAL_MODE_ID}`, 'Confidential mode')
  await checkTidelineContainerElementTooltip(`poolBolus_confidential_group_${CONFIDENTIAL_MODE_ID}`, 'Confidential mode')
  await checkTidelineContainerElementTooltip(`poolBasal_confidential_group_${CONFIDENTIAL_MODE_ID}`, 'Confidential mode')
  await checkTidelineContainerElementTooltip(`note_group_${NOTE_ID}`, 'Note2:00 pmYann BlancThis day was very stressful')
  await checkTidelineContainerElementTooltip(`wizard_group_${WIZARD_UNDELIVERED_ID}`, `Meal8:25 pmCarbs45gHigh fat mealEntered at${moment(WIZARD_UNDELIVERED_INPUT_TIME).format('h:mm a')}IOB3.18ULoop modeBolus TypeStandardRecommended25.0UUndelivered2.70UDelivered22.3U`)
  expect(screen.queryByTestId(`wizard_group_${WIZARD_UMM_ID}`)).not.toBeInTheDocument()
  await checkTidelineContainerElementTooltip(`wizard_group_${WIZARD_POSITIVE_OVERRIDE_ID}`, `Meal8:45 pmCarbs100gEntered at${moment(WIZARD_POSITIVE_OVERRIDE_INPUT_TIME).format('h:mm a')}IOB3.12ULoop modeBolus TypeStandardRecommended14.35UOverride+5.00UDelivered19.35U`)
  await checkTidelineContainerElementTooltip(`wizard_group_${WIZARD_NEGATIVE_OVERRIDE_ID}`, `Meal8:55 pmCarbs100gEntered at${moment(WIZARD_NEGATIVE_OVERRIDE_INPUT_TIME).format('h:mm a')}IOB3.06ULoop modeBolus TypeStandardRecommended10.05UOverride−1.0UDelivered9.05U`)
  await checkTidelineContainerElementTooltip(`wizard_group_${WIZARD_LOW_OVERRIDE_ID}`, `Meal9:05 pmCarbs100gEntered at${moment(WIZARD_INPUT_TIME).format('h:mm a')}IOB3.06ULoop modeBolus TypeStandardDelivered10.05U`)
  await checkTidelineContainerElementTooltip(`bolus_pen_${PEN_BOLUS_ID}`, 'Pen9:55 pmDelivered4.05U')
  await checkTidelineContainerElementTooltip(`bolus_manual_${MANUAL_BOLUS_ID}`, 'Manual10:55 pmBolus TypeStandardDelivered5.05U')
  await checkTidelineContainerElementTooltip(`bolus_correction_${CORRECTION_BOLUS_ID}`, 'Correction6:15 pmIOB5.63ULoop modeBolus TypeStandardDelivered1.54U')
  await checkTidelineContainerElementTooltip(`carb_group_${CARB_ID}`, '2:00 pmRecommended16gConfirmed15g')
  await checkTidelineContainerElementTooltip(`pa_group_${PHYSICAL_ACTIVITY_ID}`, `Physical Activity3:00 pmNameRunningIntensitymoderateDuration30 minutesEntered at${moment(PHYSICAL_ACTIVITY_CREATE_TIME).format('h')}:00 pmUpdated at${moment(PHYSICAL_ACTIVITY_UPDATE_TIME).format('h')}:10 pm`)
  await checkTidelineContainerElementTooltip(`pa_group_${PHYSICAL_ACTIVITY_WITHOUT_NAME_ID}`, `Physical Activity4:00 pmIntensitymoderateDuration30 minutesEntered at${moment(PHYSICAL_ACTIVITY_WITHOUT_NAME_TIME).format('h')}:00 pm`)
  expect(screen.queryByTestId(`pa_group_${PHYSICAL_ACTIVITY_WITHOUT_NAME_ID}`)).not.toContain('Updated at')
  await checkTidelineContainerElementTooltip(`reservoir_group_${RESERVOIR_CHANGE_ID}`, 'Pump7:00 pmCartridge change')
  await checkTidelineContainerElementTooltip(`param_group_${PARAMETER_ID}`, 'Settings change6:00 pmAggressiveness for lunch110→100%')
  await checkTidelineContainerElementTooltip(`cbg_group_${CBG_ID}`, 'Glycemia5:30 pmGlucose189')
  await checkTidelineContainerElementTooltip(`smbg_group_${SMBG_ID}`, 'Glycemia5:15 pmGlucose189Calibration')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_HYPERGLYCEMIA_ID}`, 'Alert 101132:00 amHyperglycemiaG6 readings are above a configurable threshold (250 mg/dL by default).IMPORTANT: this alert is triggered only if loop mode is OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_HYPOGLYCEMIA_ID}`, 'Alarm 120003:00 amHypoglycemiaYour glycemia is below 55 mg/dL.IMPORTANT this alarm is triggered only if loop mode is OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_EMPTY_INSULIN_CARTRIDGE_ID}`, 'Alarm 710023:30 amCartridge emptyThere is no insulin left in the cartridge. Insert a new cartridge.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 710014:00 amPump empty batteryThe battery in your pump is dead. Insert a new battery.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_HYPOGLYCEMIA_ID}`, 'Alert 101174:30 amHypoglycemia alertG6 readings are below a configurable threshold (70 mg/dL by default).IMPORTANT: this alert is triggered only if loop mode is OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_INCOMPATIBLE_ACTIONS_ON_PUMP_ID}`, 'Alarm 710035:00 amIncompatible actions on the pumpSome actions on the pump are not supported. Loop mode is now off and cannot be restarted for up to 3 hours.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_INSULIN_CARTRIDGE_EXPIRED_ID}`, 'Alarm 710205:30 amInsulin cartridge expiredInsulin cartridge has expired. Insert a new cartridge.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_OCCLUSION_ID}`, 'Alarm 710046:00 amOcclusionThe insulin cannot flow freely. Change the complete infusion set. If the message occurs again, change the cartridge as well.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_EMPTY_INSULIN_CARTRIDGE_ID}`, 'Alarm 410026:30 amEmpty insulin cartridgeYour pump stopped because the insulin cartridge is empty.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 410017:00 amEmpty pump batteryThe pump will stop because its battery is empty.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_INSULIN_CARTRIDGE_EXPIRED_ID}`, 'Alarm 410037:30 amInsulin cartridge expiredYour pump stopped because the insulin cartridge has expired.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_OCCLUSION_ID}`, 'Alarm 410048:00 amOcclusionThe pump stopped because it has detected an occlusion.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_LONG_HYPERGLYCEMIA_ID}`, 'Alarm 150008:30 amHyperglycemiaThe G6 readings have been higher than 320 mg/dL for more than 20 minutes.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_LONG_HYPOGLYCEMIA_ID}`, 'Alarm 240009:00 amHypoglycemiaYour G6 reading has been below 60 mg/dL for at least 25 minutes.IMPORTANT: this alarm is triggered only if loop mode is ON.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_NO_READINGS_HYPOGLYCEMIA_RISK_ID}`, 'Alert 201009:30 am15 minutes without G6 readings and hypoglycemia riskThe system has not received any G6 reading for 15 minutes. However, the last known G6 reading was less than 100 mg/dL.IMPORTANT: this alert is triggered only if loop mode is ON.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_SENSOR_SESSION_EXPIRED_ID}`, 'Alarm 1100010:00 amSensor session expiredThe sensor session has expired.IMPORTANT: If loop mode was ON, it will stop within the next 30 minutes.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_SUDDEN_RISE_IN_GLYCEMIA_ID}`, 'Alert 2010210:30 amA sudden rise in glycemia has been notedA sudden rise in glycemia was detected.IMPORTANT: this alert is triggered only if loop mode is ON.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_URGENT_LOW_SOON_ID}`, 'Alert 1011211:00 amUrgent low soonThe transmitter predicts that your glucose will be at or below 55 mg/dL in 20 minutes.IMPORTANT: this alert is triggered only if loop mode is OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_DANA_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 5100111:30 amPump battery emptyThe pump battery is empty.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_DANA_EMPTY_RESERVOIR_ID}`, 'Alarm 5100212:00 pmReservoir emptyThere is no insulin left in the reservoir.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_DANA_INCOMPATIBLE_ACTIONS_ON_PUMP_ID}`, 'Alarm 5100312:30 pmIncompatible action on the pumpCertain actions on the pump are not supported. Loop mode is now OFF and cannot be restarted for up to 3 hours.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_DANA_OCCLUSION_ID}`, 'Alarm 510041:00 pmOcclusionAn occlusion was detected, which means that insulin delivery is not working at all or is restricted.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_MEDISAFE_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 910011:30 pmPump battery emptyThe pump battery is empty.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_MEDISAFE_EMPTY_RESERVOIR_ID}`, 'Alarm 910022:00 pmReservoir emptyThere is no insulin left in the reservoir.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_MEDISAFE_OCCLUSION_ID}`, 'Alarm 910042:30 pmOcclusionAn occlusion was detected, which means that insulin delivery is not working at all or is restricted.')
  await checkTidelineContainerElementTooltip(`warmup_group_${WARMUP_01_ID}`, 'Sensor warmup6:30 pmSession end9:00 pm')
  await checkTidelineContainerElementTooltip(`event_group_${ZEN_MODE_ID}`, 'Zen mode11:00 pmDuration2hours')
  await checkTidelineContainerElementTooltip(`event_group_${ZEN_MODE_ID_WITH_GLY}`, 'Zen mode10:00 pmTarget glucose level130mg/dLSet target110mg/dLDifference+20mg/dLDuration2hours')
  await checkTidelineContainerElementTooltip(`basal_group_${BASAL_LOOP_MODE_ON_ID}`, 'Basal rate6:30 pmEnd time6:30 pmLoop modeONDelivered0.80U/h')
  await checkTidelineContainerElementTooltip(`basal_group_${BASAL_LOOP_MODE_OFF_ID}`, 'Basal rate6:31 pmEnd time6:31 pmLoop modeOFFDelivered0.20U/h')
  await checkTidelineContainerElementTooltip(`basal_group_${BASAL_TEMP_ID}`, 'Basal rate6:32 pmEnd time6:32 pmTemp basalDelivered0.30U/h')
  await checkTidelineContainerElementTooltip(`basal_group_${BASAL_MANUAL_ID}`, 'Basal rate6:33 pmEnd time6:33 pmLoop modeOFFDelivered0.10U/h')
}

export const checkDailyTidelineContainerTooltipsDBLG2OrRecentSoftware = async () => {
  expect(await screen.findByTestId(`alarmEvent_group_${ALARM_EVENT_G6_HYPERGLYCEMIA_ID}`, {}, { timeout: 3000 })).toBeVisible() // This is used to wait for the container to be fully initialized
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_HYPERGLYCEMIA_ID}`, 'Alert 101132:00 amYour glucose is highG6 readings are above a configurable threshold (250 mg/dL by default).IMPORTANT: this alert is triggered only if loop mode is OFF.Occurred multiple times with a frequency of 30 minutes or less:at 2:10 am')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_HYPOGLYCEMIA_ID}`, 'Alarm 120003:00 amUrgent LowYour glycemia is below 55 mg/dL.IMPORTANT this alarm is triggered only if loop mode is OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_EMPTY_INSULIN_CARTRIDGE_ID}`, 'Alarm 710023:30 amCartridge emptyThere is no insulin left in the cartridge. Insert a new cartridge.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 710014:00 amPump empty batteryThe battery in your pump is dead. Insert a new battery.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_HYPOGLYCEMIA_ID}`, 'Alert 101174:30 amHypoglycemia alertG6 readings are below a configurable threshold (70 mg/dL by default).IMPORTANT: this alert is triggered only if loop mode is OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_INCOMPATIBLE_ACTIONS_ON_PUMP_ID}`, 'Alarm 710035:00 amIncompatible actions on the pumpSome actions on the pump are not supported. Loop mode is now off and cannot be restarted for up to 3 hours.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_INSULIN_CARTRIDGE_EXPIRED_ID}`, 'Alarm 710205:30 amInsulin cartridge expiredInsulin cartridge has expired. Insert a new cartridge.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_OCCLUSION_ID}`, 'Alarm 710046:00 amOcclusionThe insulin cannot flow freely. Change the complete infusion set. If the message occurs again, change the cartridge as well.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_EMPTY_INSULIN_CARTRIDGE_ID}`, 'Alarm 410026:30 amEmpty insulin cartridgeYour pump stopped because the insulin cartridge is empty.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 410017:00 amEmpty pump batteryThe pump will stop because its battery is empty.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_INSULIN_CARTRIDGE_EXPIRED_ID}`, 'Alarm 410037:30 amInsulin cartridge expiredYour pump stopped because the insulin cartridge has expired.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_OCCLUSION_ID}`, 'Alarm 410048:00 amOcclusionThe pump stopped because it has detected an occlusion.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_LONG_HYPERGLYCEMIA_ID}`, 'Alarm 150008:30 amYour glucose is highHyperglycemia during a period')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_LONG_HYPOGLYCEMIA_ID}`, 'Alarm 240009:00 amUrgent LowYour G6 reading has been below 60 mg/dL for at least 25 minutes.IMPORTANT: this alarm is triggered only if loop mode is ON.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_NO_READINGS_HYPOGLYCEMIA_RISK_ID}`, 'Alert 201009:30 amNo glucose readings for over 15 minutes. Risk of hypoglycemia.The system has not received any G6 reading for 15 minutes. However, the last known G6 reading was less than 100 mg/dL.IMPORTANT: this alert is triggered only if loop mode is ON.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_SENSOR_SESSION_EXPIRED_ID}`, 'Alarm 1100010:00 amSensor session expiredThe sensor session has expired.IMPORTANT: If loop mode was ON, it will stop within the next 30 minutes.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_SUDDEN_RISE_IN_GLYCEMIA_ID}`, 'Alert 2010210:30 amRapid rise in glycemiaA sudden rise in glycemia was detected.IMPORTANT: this alert is triggered only if loop mode is ON.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_URGENT_LOW_SOON_ID}`, 'Alert 1011211:00 amUrgent low soonThe transmitter predicts that your glucose will be at or below 55 mg/dL in 20 minutes.IMPORTANT: this alert is triggered only if loop mode is OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_DANA_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 5100111:30 amPump battery emptyThe pump battery is empty.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_DANA_EMPTY_RESERVOIR_ID}`, 'Alarm 5100212:00 pmReservoir emptyThere is no insulin left in the reservoir.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_DANA_INCOMPATIBLE_ACTIONS_ON_PUMP_ID}`, 'Alarm 5100312:30 pmIncompatible action on the pumpCertain actions on the pump are not supported. Loop mode is now OFF and cannot be restarted for up to 3 hours.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_DANA_OCCLUSION_ID}`, 'Alarm 510041:00 pmOcclusionAn occlusion was detected, which means that insulin delivery is not working at all or is restricted.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_MEDISAFE_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 910011:30 pmPump battery emptyThe pump battery is empty.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_MEDISAFE_EMPTY_RESERVOIR_ID}`, 'Alarm 910022:00 pmReservoir emptyThere is no insulin left in the reservoir.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_MEDISAFE_OCCLUSION_ID}`, 'Alarm 910042:30 pmOcclusionAn occlusion was detected, which means that insulin delivery is not working at all or is restricted.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_BRIEF_SENSOR_ISSUE}`, 'Alert A01093:30 pmBrief sensor issue.Temporary issue with the sensor.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_GRACE_PERIOD_EXPIRED}`, 'Alarm A10004:00 pmGrace period expiredYour sensor\'s grace period has expired.IMPORTANT: if loop mode was ON, it has been turned OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_HYPERGLYCEMIA_ID}`, 'Alert A01154:30 pmHigh glucose in open loopYour sensor reading is at or above the level you set.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_HYPOGLYCEMIA_ID}`, 'Alarm A20005:00 pmUrgent LowYour sensor reading is 55 mg/dL or lower.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_LONG_HYPERGLYCEMIA_ID}`, 'Alarm A50005:30 pmProlonged hyperglycemiaYour glucose readings have been above 320 mg/dL for 90 minutes or more.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_SENSOR_FAILED_ID}`, 'Alarm A30009:00 pmSensor failedThe sensor has failed. You will not receive readings until you start a new sensor. Loop mode has been turned OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_SENSOR_SESSION_EXPIRED_ID}`, 'Alert A01219:30 pmSensor expired - grace period startingThe sensor has expired and your grace period has started.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_SIGNAL_LOSS_ID}`, 'Alert A010810:00 pmSignal loss in open loopLost communication with the sensor.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_URGENT_LOW_SOON_ID}`, 'Alert A010210:30 pmUrgent low soon in open loopYour glucose is expected to drop below 55 mg/dL within the next 20 minutes.')
}

export const checkDailyTidelineContainerTooltipsDblg2 = async () => {
  expect(await screen.findByTestId(`nightMode_group_${NIGHT_MODE_ID}`, {}, { timeout: 3000 })).toBeVisible() // This is used to wait for the container to be fully initialized
  await checkTidelineContainerElementTooltip(`nightMode_group_${NIGHT_MODE_ID}`, 'Night mode11:00 pmDuration10 hours')
  await checkTidelineContainerElementTooltip(`iob_group_${IOB_ID}`, 'Active insulin5:30 pmInsulin on board (IOB)Insulin25.00U')
  await checkTidelineContainerElementTooltip(`bolus_auto_meal_${AUTO_MEAL_BOLUS_ID}`, 'Meal5:30 pmAuto MealLoop modeBolus TypeStandardDelivered0.5U')
  await checkTidelineContainerElementTooltip(`autoMeal_group_${AUTO_MEAL_EVENT_ID}`, 'Meal5:30 pmAuto Meal')
  const autoMealGroup = screen.getByTestId(`autoMeal_group_${AUTO_MEAL_EVENT_ID}`)
  expect(autoMealGroup.querySelector('circle.d3-auto-meal-badge')).toBeInTheDocument()
  expect(autoMealGroup.querySelector('text.d3-auto-meal-badge-text')).toHaveTextContent(/^A$/)
  await checkTidelineContainerElementTooltip(`wizard_group_${WIZARD_WITHOUT_BOLUS_ID}`, `Meal9:10 pmCarbs30gEntered at${moment(WIZARD_INPUT_TIME).format('h:mm a')}No bolus recommended`)
  await checkTidelineContainerElementTooltip(`warmup_group_${WARMUP_G7_ID}`, 'Sensor8:00 pmSensor warmup')
}

export const checkDailyTidelineContainerTooltipsMmolL = async () => {
  expect(await screen.findByTestId(`poolBG_confidential_group_${CONFIDENTIAL_MODE_ID}`, {}, { timeout: 3000 })).toBeVisible() // This is used to wait for the container to be fully initialized
  await checkTidelineContainerElementTooltip(`poolBG_confidential_group_${CONFIDENTIAL_MODE_ID}`, 'Confidential mode')
  await checkTidelineContainerElementTooltip(`poolBolus_confidential_group_${CONFIDENTIAL_MODE_ID}`, 'Confidential mode')
  await checkTidelineContainerElementTooltip(`poolBasal_confidential_group_${CONFIDENTIAL_MODE_ID}`, 'Confidential mode')
  await checkTidelineContainerElementTooltip(`wizard_group_${WIZARD_UNDELIVERED_ID}`, `Meal8:25 pmCarbs45gHigh fat mealEntered at${moment(WIZARD_UNDELIVERED_INPUT_TIME).format('h:mm a')}IOB3.18ULoop modeBolus TypeStandardRecommended25.0UUndelivered2.70UDelivered22.3U`)
  expect(screen.queryByTestId(`wizard_group_${WIZARD_UMM_ID}`)).not.toBeInTheDocument()
  await checkTidelineContainerElementTooltip(`wizard_group_${WIZARD_POSITIVE_OVERRIDE_ID}`, `Meal8:45 pmCarbs100gEntered at${moment(WIZARD_POSITIVE_OVERRIDE_INPUT_TIME).format('h:mm a')}IOB3.12ULoop modeBolus TypeStandardRecommended14.35UOverride+5.00UDelivered19.35U`)
  await checkTidelineContainerElementTooltip(`wizard_group_${WIZARD_NEGATIVE_OVERRIDE_ID}`, `Meal8:55 pmCarbs100gEntered at${moment(WIZARD_NEGATIVE_OVERRIDE_INPUT_TIME).format('h:mm a')}IOB3.06ULoop modeBolus TypeStandardRecommended10.05UOverride−1.0UDelivered9.05U`)
  await checkTidelineContainerElementTooltip(`carb_group_${CARB_ID}`, 'Rescue carbs2:00 pmRecommended16gConfirmed15g')
  await checkTidelineContainerElementTooltip(`pa_group_${PHYSICAL_ACTIVITY_ID}`, `Physical Activity3:00 pmNameRunningIntensitymoderateDuration30 minutesEntered at${moment(PHYSICAL_ACTIVITY_CREATE_TIME).format('h')}:00 pm`)
  await checkTidelineContainerElementTooltip(`reservoir_group_${RESERVOIR_CHANGE_ID}`, 'Pump7:00 pmCartridge change')
  await checkTidelineContainerElementTooltip(`param_group_${PARAMETER_ID}`, 'Settings change6:00 pmAggressiveness for lunch110→100%')
  await checkTidelineContainerElementTooltip(`cbg_group_${CBG_ID}`, 'Glycemia5:30 pmGlucose10.5')
  await checkTidelineContainerElementTooltip(`smbg_group_${SMBG_ID}`, 'Glycemia5:15 pmGlucose10.5Calibration')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_HYPERGLYCEMIA_ID}`, 'Alert 101132:00 amHyperglycemiaG6 readings are above a configurable threshold (13.9 mmol/L by default).IMPORTANT: this alert is triggered only if loop mode is OFF.Occurred multiple times with a frequency of 30 minutes or less:at 2:10 am')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_HYPOGLYCEMIA_ID}`, 'Alarm 120003:00 amHypoglycemiaYour glycemia is below 3.1 mmol/L.IMPORTANT this alarm is triggered only if loop mode is OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_EMPTY_INSULIN_CARTRIDGE_ID}`, 'Alarm 710023:30 amCartridge emptyThere is no insulin left in the cartridge. Insert a new cartridge.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 710014:00 amPump empty batteryThe battery in your pump is dead. Insert a new battery.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_HYPOGLYCEMIA_ID}`, 'Alert 101174:30 amHypoglycemia alertG6 readings are below a configurable threshold (3.9 mmol/L by default).IMPORTANT: this alert is triggered only if loop mode is OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_INCOMPATIBLE_ACTIONS_ON_PUMP_ID}`, 'Alarm 710035:00 amIncompatible actions on the pumpSome actions on the pump are not supported. Loop mode is now off and cannot be restarted for up to 3 hours.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_INSULIN_CARTRIDGE_EXPIRED_ID}`, 'Alarm 710205:30 amInsulin cartridge expiredInsulin cartridge has expired. Insert a new cartridge.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_INSIGHT_OCCLUSION_ID}`, 'Alarm 710046:00 amOcclusionThe insulin cannot flow freely. Change the complete infusion set. If the message occurs again, change the cartridge as well.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_EMPTY_INSULIN_CARTRIDGE_ID}`, 'Alarm 410026:30 amEmpty insulin cartridgeYour pump stopped because the insulin cartridge is empty.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 410017:00 amEmpty pump batteryThe pump will stop because its battery is empty.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_INSULIN_CARTRIDGE_EXPIRED_ID}`, 'Alarm 410037:30 amInsulin cartridge expiredYour pump stopped because the insulin cartridge has expired.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_KALEIDO_OCCLUSION_ID}`, 'Alarm 410048:00 amOcclusionThe pump stopped because it has detected an occlusion.The pump can no longer deliver insulin.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_LONG_HYPERGLYCEMIA_ID}`, 'Alarm 150008:30 amHyperglycemiaThe G6 readings have been higher than 17.8 mmol/L for more than 20 minutes.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_LONG_HYPOGLYCEMIA_ID}`, 'Alarm 240009:00 amHypoglycemiaYour G6 reading has been below 3.3 mmol/L for at least 25 minutes.IMPORTANT: this alarm is triggered only if loop mode is ON.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_NO_READINGS_HYPOGLYCEMIA_RISK_ID}`, 'Alert 201009:30 am15 minutes without G6 readings and hypoglycemia riskThe system has not received any G6 reading for 15 minutes. However, the last known G6 reading was less than 5.6 mmol/L.IMPORTANT: this alert is triggered only if loop mode is ON.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_SENSOR_SESSION_EXPIRED_ID}`, 'Alarm 1100010:00 amSensor session expiredThe sensor session has expired.IMPORTANT: If loop mode was ON, it will stop within the next 30 minutes.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_SUDDEN_RISE_IN_GLYCEMIA_ID}`, 'Alert 2010210:30 amA sudden rise in glycemia has been notedA sudden rise in glycemia was detected.IMPORTANT: this alert is triggered only if loop mode is ON.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G6_URGENT_LOW_SOON_ID}`, 'Alert 1011211:00 amUrgent low soonThe transmitter predicts that your glucose will be at or below 3.1 mmol/L in 20 minutes.IMPORTANT: this alert is triggered only if loop mode is OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_BRIEF_SENSOR_ISSUE}`, 'Alert A01093:30 pmBrief sensor issue.Temporary issue with the sensor.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_GRACE_PERIOD_EXPIRED}`, 'Alarm A10004:00 pmGrace period expiredYour sensor\'s grace period has expired.IMPORTANT: if loop mode was ON, it has been turned OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_HYPERGLYCEMIA_ID}`, 'Alert A01154:30 pmHigh glucose in open loopYour sensor reading is at or above the level you set.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_HYPOGLYCEMIA_ID}`, 'Alarm A20005:00 pmUrgent LowYour sensor reading is 3.1 mmol/L or lower.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_LONG_HYPERGLYCEMIA_ID}`, 'Alarm A50005:30 pmProlonged hyperglycemiaYour glucose readings have been above 17.8 mmol/L for 90 minutes or more.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_SENSOR_FAILED_ID}`, 'Alarm A30009:00 pmSensor failedThe sensor has failed. You will not receive readings until you start a new sensor. Loop mode has been turned OFF.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_SENSOR_SESSION_EXPIRED_ID}`, 'Alert A01219:30 pmSensor expired - grace period startingThe sensor has expired and your grace period has started.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_SIGNAL_LOSS_ID}`, 'Alert A010810:00 pmSignal loss in open loopLost communication with the sensor.')
  await checkTidelineContainerElementTooltip(`alarmEvent_group_${ALARM_EVENT_G7_URGENT_LOW_SOON_ID}`, 'Alert A010210:30 pmUrgent low soon in open loopYour glucose is expected to drop below 3.1 mmol/L within the next 20 minutes.')
}

export const checkDailyStatsWidgetsTooltips = async () => {
  const patientStatistics = within(await screen.findByTestId('patient-statistics', {}, { timeout: 3000 }))
  await checkStatTooltip(patientStatistics, 'Time In Range', TIME_IN_RANGE_TOOLTIP)
  await checkStatTooltip(patientStatistics, 'Avg. Glucose (CGM)', AVG_GLUCOSE_TOOLTIP)
  await checkStatTooltip(patientStatistics, getTranslation('total-insulin'), TOTAL_INSULIN_TOOLTIP)
  await checkStatTooltip(patientStatistics, 'Time In Loop Mode', TIME_IN_LOOP_MODE_TOOLTIP)
  await checkStatTooltip(patientStatistics, 'Total of declared carbs', TOTAL_CARBS_DECLARED_TOOLTIP)
  await checkStatTooltip(patientStatistics, 'Standard Deviation', STANDARD_DEVIATION_TOOLTIP)
  await checkStatTooltip(patientStatistics, 'CV (CGM)', CV_TOOLTIP)
  await checkStatTooltip(patientStatistics, 'Manual bolus', MANUAL_BOLUS_TOOLTIP)
  await checkStatTooltip(patientStatistics, 'Rescue carbs', RESCUE_CARBS_TOOLTIP)
}

export const checkEventsSuperposition = async () => {
  const eventSuperposition = screen.getByTestId(`eventSuperposition_group_${EVENT_SUPERPOSITION_ALARM_EVENT_MEDISAFE_OCCLUSION_ID}`)
  expect(eventSuperposition).toBeVisible()
  expect(eventSuperposition).toHaveTextContent('6')

  fireEvent.click(eventSuperposition)
  const popover = screen.getByTestId(`events-superposition-popover-${EVENT_SUPERPOSITION_ALARM_EVENT_MEDISAFE_OCCLUSION_ID}`)
  expect(popover).toBeVisible()

  const alarmEventMedisafeOcclusionContentMultipleOccurrences = 'Alarm 910043:00 pmAn occlusion was detected, which means that insulin delivery is not working at all or is restricted.Occurred multiple times with a frequency of 30 minutes or less:at 3:02 pm'
  const alarmEventUrgentLowSoonContent = 'Alert 101123:10 pmThe transmitter predicts that your glucose will be at or below 55 mg/dL in 20 minutes.IMPORTANT: this alert is triggered only if loop mode is OFF.'
  const alarmEventSuddenRiseInGlycemiaContent = 'Alert 201023:20 pmA sudden rise in glycemia was detected.IMPORTANT: this alert is triggered only if loop mode is ON.'
  const warmupContent = 'Sensor warmup3:05 pmSession end9:00 pm'
  const reservoirChangeContent = 'Cartridge change3:15 pm'

  expect(popover).toHaveTextContent(`${alarmEventMedisafeOcclusionContentMultipleOccurrences}${warmupContent}${alarmEventUrgentLowSoonContent}${reservoirChangeContent}${alarmEventSuddenRiseInGlycemiaContent}`)
}

const checkPoolBackground = (poolId: string) => {
  const timeSlots = screen.getAllByTestId(new RegExp(`^${poolId}_poolBackground_group_`))
  timeSlots.forEach((timeSlot) => {
    expect(timeSlot.querySelectorAll('rect.d3-fill-background')).toHaveLength(1)
    expect(timeSlot.querySelectorAll('rect.d3-fill-hour')).toHaveLength(1)
  })
}

const checkDailyViewChartsCommon = () => {
  ['poolMessages', 'poolEvents', 'poolBG', 'poolBolus', 'poolBasal'].forEach(checkPoolBackground)
  expect(screen.getByTestId('poolBG_guidelines_line_d3-line-bg-threshold-low_70')).toBeInTheDocument()
  expect(screen.getByTestId('poolBG_guidelines_line_d3-line-bg-threshold-high_180')).toBeInTheDocument()

  const glucoseChartLabel = screen.getByTestId('poolBG-chart-label')
  expect(glucoseChartLabel).toHaveTextContent('Glucose (mg/dL)')

  const eventsChartLabel = screen.getByTestId('poolEvents-chart-label')
  expect(eventsChartLabel).toHaveTextContent('Events')

  const bolusChartLabel = screen.getByTestId('poolBolus-chart-label')
  expect(bolusChartLabel).toHaveTextContent('Bolus (U) & Carbohydrates (g)')
  // The legends are displayed in the chart: no button to open them in a drawer
  expect(screen.queryByTestId('poolBolus_legend_button')).not.toBeInTheDocument()

  const basalChartLabel = screen.getByTestId('poolBasal-chart-label')
  expect(basalChartLabel).toHaveTextContent('Basal Rates (U/h)')

  // The highest programmed bolus in this data is 25U, which extends the guideline ladder to 1, 5, 10, 20, 30
  expect(screen.getByTestId('poolBolus_guideline_chips')).toHaveTextContent('15102030')

  // The basal rate in this data never reaches the 1 U/h guideline threshold, so no chip is shown
  expect(screen.getByTestId('poolBasal_guideline_chips')).toHaveTextContent('')
}

const checkDailyViewXAxis = () => {
  // Hour labels of each time slot, and the day label at midnight (Europe/Paris)
  const timeSlots = screen.getAllByTestId(/^poolXAxis_dailyXAxis_group_/)
  expect(timeSlots.map((timeSlot) => timeSlot.textContent).join('')).toBe('9:00 pm12:00 amMonday, August 83:00 am6:00 am9:00 am12:00 pm3:00 pm6:00 pm9:00 pm')
}

export const checkDailyViewChartMobileLayout = async () => {
  const chartContainer = await screen.findByTestId('tidelineContainer', {}, { timeout: 3000 })
  // The chart may first be rendered before the mobile screen is detected, then re-created
  await waitFor(() => {
    expect(chartContainer.querySelector('svg')).toHaveClass('d3-daily-mobile')
  }, { timeout: 3000 })

  // The chart takes the whole screen width, without the surrounding card
  expect(chartContainer.closest('.patient-data-content-inner')).toHaveClass('patient-data-content-inner-mobile')
  expect(screen.getByTestId('daily-header')).toHaveStyle({ justifyContent: 'center' })

  // No scroll bar below the chart
  expect(document.getElementById('tidelineScrollNav')).not.toBeInTheDocument()
  expect(document.querySelector('.scrollThumb')).not.toBeInTheDocument()

  expect(screen.queryByTestId('new-note-button')).not.toBeInTheDocument()
  expect(screen.queryByTestId('poolBolus_legend_bolus')).not.toBeInTheDocument()
  expect(screen.queryByTestId('poolBolus_legend_carbs')).not.toBeInTheDocument()

  // Titles and legends spaced from the sides of the screen
  expect(screen.getByTestId('poolBG-chart-label').getAttribute('transform')).toMatch(/^translate\(8,/)
  const chartWidth = Number(chartContainer.querySelector('svg').getAttribute('width'))
  expect(screen.getByTestId('poolBG_legend_bg').getAttribute('transform')).toMatch(new RegExp(String.raw`^translate\(${chartWidth - 8},`))

  // Stats centered below the chart
  expect(screen.getByTestId('patient-statistics').closest('.patient-data-sidebar')).toHaveStyle({ paddingLeft: '16px', paddingRight: '16px' })
}

export const checkDailyViewMobileStatTooltipOnTap = async () => {
  const patientStatistics = within(await screen.findByTestId('patient-statistics', {}, { timeout: 3000 }))
  await checkStatTooltipOnTap(patientStatistics, 'Time In Range', TIME_IN_RANGE_TOOLTIP)
}

export const checkDailyViewChartFooterIsNotDisplayed = () => {
  expect(screen.queryByRole('button', { name: getTranslation('Refresh') })).not.toBeInTheDocument()
}

export const checkDailyViewXAxisMobile = () => {
  // One tick every hour, and the day label at midnight (Europe/Paris)
  const timeSlots = screen.getAllByTestId(/^poolXAxis_dailyXAxis_group_/)
  expect(timeSlots.map((timeSlot) => timeSlot.textContent).join('')).toBe('9:00 pm10:00 pm11:00 pm12:00 amSunday, August 71:00 am2:00 am3:00 am4:00 am5:00 am6:00 am7:00 am8:00 am9:00 am10:00 am11:00 am12:00 pm1:00 pm2:00 pm3:00 pm4:00 pm5:00 pm6:00 pm7:00 pm8:00 pm9:00 pm10:00 pm11:00 pm12:00 amMonday, August 81:00 am2:00 am3:00 am4:00 am5:00 am6:00 am7:00 am8:00 am9:00 am10:00 am11:00 am12:00 pm1:00 pm2:00 pm3:00 pm4:00 pm5:00 pm6:00 pm7:00 pm8:00 pm9:00 pm10:00 pm11:00 pm')
}

/**
 * @param expectedTicks The expected text content of the ticks displayed on screen (not hidden by the chart clip path)
 */
const checkDailyViewXAxisVisibleTicks = (expectedTicks: string) => {
  // jsdom does not compute the layout: compare the tick positions, panned, to the displayed area
  const clipRect = document.querySelector('#mainClipPath rect')
  const visibleStartX = Number(clipRect.getAttribute('x'))
  const visibleEndX = visibleStartX + Number(clipRect.getAttribute('width'))
  const translateX = Number(/translate\(([^,]+),/.exec(document.getElementById('poolXAxis_fill').getAttribute('transform'))[1])

  const visibleTimeSlots = screen.getAllByTestId(/^poolXAxis_dailyXAxis_group_/).filter((timeSlot) => {
    const x = Number(timeSlot.querySelector('line').getAttribute('x1')) + translateX
    return x >= visibleStartX && x < visibleEndX
  })
  // 4 hours displayed: one tick every hour
  expect(visibleTimeSlots).toHaveLength(4)
  expect(visibleTimeSlots.map((timeSlot) => timeSlot.textContent).join('')).toBe(expectedTicks)
}

export const checkDailyViewXAxisMobileVisibleTicks = () => {
  // Most recent hours, 15:30-19:30 UTC displayed (Europe/Paris)
  checkDailyViewXAxisVisibleTicks('6:00 pm7:00 pm8:00 pm9:00 pm')
}

export const checkDailyViewXAxisMobileTimezoneChange = () => {
  // Change from Europe/Paris to Europe/Dublin at 22:30 UTC, within the last slot of the chart (20:00-24:00 UTC):
  // the hourly tick at 23:00 UTC is labeled in Europe/Dublin time (11 PM), not in Europe/Paris time (12 AM)
  const lastSlotTicks = screen.getAllByTestId(/^poolXAxis_dailyXAxis_group_/).slice(-4)
  expect(lastSlotTicks.map((timeSlot) => timeSlot.textContent).join('')).toBe('9:00 pm10:00 pm11:00 pm11:00 pm')
}

export const checkDailyViewPoolBackgroundMobile = () => {
  // A full vertical line below each hourly tick
  const timeSlots = screen.getAllByTestId(/^poolXAxis_dailyXAxis_group_/)
  timeSlots.forEach((timeSlot) => {
    const poolBackgroundSlotId = timeSlot.dataset.testid.replace('poolXAxis_dailyXAxis_', 'poolBG_poolBackground_')
    expect(screen.getByTestId(poolBackgroundSlotId).querySelectorAll('rect.d3-fill-hour')).toHaveLength(1)
  })
}

export const checkDailyViewAtMostRecentData = () => {
  // The chart ends 30 minutes after the most recent datum: we can't go further
  expect(screen.getByTestId('button-nav-next')).toBeDisabled()
  expect(screen.getByTestId('button-nav-mostrecent')).toBeDisabled()
}

/**
 * @param router The application router, holding the displayed date in the URL
 * @param expectedDate The date (ISO string) at the center of the chart
 */
const checkDailyViewCenterDate = async (router: Router, expectedDate: string) => {
  // Wait for the end of the chart transition
  await waitFor(() => {
    expect(new URLSearchParams(router.state.location.search).get('date')).toBe(expectedDate)
  }, { timeout: 3000 })
}

export const checkDailyViewMobileDateBeyondMostRecent = async (router: Router) => {
  // The date of the URL is after the most recent hours: the chart, the date and the URL are moved to the most recent hours
  await checkDailyViewCenterDate(router, '2022-08-08T17:30:00.000Z')
  checkDailyViewXAxisVisibleTicks('6:00 pm7:00 pm8:00 pm9:00 pm')
  checkDailyViewAtMostRecentData()
}

const checkDailyViewMobileDrawer = async (testId: string, expectedContent: string) => {
  const element = await screen.findByTestId(testId, {}, { timeout: 3000 })
  // A hover without a tap (emulated by touch browsers, e.g. after a pan) does not open the drawer
  await userEvent.hover(element)
  expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument()
  expect(screen.queryByTestId('daily-drawer')).not.toBeInTheDocument()

  fireEvent.click(element)
  expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument()
  expect(screen.getByTestId('daily-drawer')).toHaveTextContent(expectedContent)

  // Leaving the element (mouseout after the tap) does not close the drawer
  await userEvent.unhover(element)
  expect(screen.getByTestId('daily-drawer')).toBeVisible()

  await userEvent.click(screen.getByTestId('daily-drawer-close-button'))
  await waitFor(() => {
    expect(screen.queryByTestId('daily-drawer')).not.toBeInTheDocument()
  })

  // Hovering the element again after closing the drawer does not reopen it
  await userEvent.hover(element)
  expect(screen.queryByTestId('daily-drawer')).not.toBeInTheDocument()
}

export const checkDailyViewMobileNightModeDrawer = async () => {
  await checkDailyViewMobileDrawer(`nightMode_group_${NIGHT_MODE_ID}`, 'Night mode11:00 pmDuration10 hours')
}

export const checkDailyViewMobileWarmUpDrawers = async () => {
  await checkDailyViewMobileDrawer(`warmup_group_${WARMUP_01_ID}`, 'Sensor warmup6:30 pmSession end9:00 pm')
  await checkDailyViewMobileDrawer(`warmup_group_${WARMUP_G7_ID}`, 'Sensor8:00 pmSensor warmup')
}

export const checkDailyViewMobileSmbgDrawer = async () => {
  await checkDailyViewMobileDrawer(`smbg_group_${SMBG_ID}`, 'Glycemia5:15 pmGlucose189 mg/dLCalibration')
}

export const checkDailyViewMobileReservoirChangeDrawer = async () => {
  await checkDailyViewMobileDrawer(`reservoir_group_${RESERVOIR_CHANGE_ID}`, 'Pump7:00 pmCartridge change')
}

export const checkDailyViewMobilePhysicalActivityDrawers = async () => {
  await checkDailyViewMobileDrawer(`pa_group_${PHYSICAL_ACTIVITY_ID}`, `Physical Activity3:00 pmNameRunningIntensitymoderateDuration30 minutesEntered at${moment(PHYSICAL_ACTIVITY_CREATE_TIME).format('h')}:00 pmUpdated at${moment(PHYSICAL_ACTIVITY_UPDATE_TIME).format('h')}:10 pm`)
  await checkDailyViewMobileDrawer(`pa_group_${PHYSICAL_ACTIVITY_WITHOUT_NAME_ID}`, `Physical Activity4:00 pmIntensitymoderateDuration30 minutesEntered at${moment(PHYSICAL_ACTIVITY_WITHOUT_NAME_TIME).format('h')}:00 pm`)
}

export const checkDailyViewMobileParameterDrawer = async () => {
  await checkDailyViewMobileDrawer(`param_group_${PARAMETER_ID}`, 'Settings change6:00 pmAggressiveness for lunch110→100%')
}

export const checkDailyViewMobileZenModeDrawers = async () => {
  await checkDailyViewMobileDrawer(`event_group_${ZEN_MODE_ID}`, 'Zen mode11:00 pmDuration2 hours')
  await checkDailyViewMobileDrawer(`event_group_${ZEN_MODE_ID_WITH_GLY}`, 'Zen mode10:00 pmTarget glucose level130 mg/dLSet target110 mg/dLDifference+20 mg/dLDuration2 hours')
}

export const checkDailyViewMobileBolusDrawers = async () => {
  await checkDailyViewMobileDrawer(`bolus_pen_${PEN_BOLUS_ID}`, 'Pen9:55 pmDelivered4.05 U')
  await checkDailyViewMobileDrawer(`bolus_correction_${CORRECTION_BOLUS_ID}`, 'Correction6:15 pmIOB5.63 ULoop modeBolus TypeStandardDelivered1.54 U')
  await checkDailyViewMobileDrawer(`bolus_manual_${MANUAL_BOLUS_ID}`, 'Manual10:55 pmBolus TypeStandardDelivered5.05 U')
  await checkDailyViewMobileDrawer(`bolus_auto_meal_${AUTO_MEAL_BOLUS_ID}`, 'Meal5:30 pmAuto MealLoop modeBolus TypeStandardDelivered0.5 U')
  await checkDailyViewMobileDrawer(`wizard_group_${WIZARD_UNDELIVERED_ID}`, `Meal8:25 pmCarbs45 gHigh fat mealEntered at${moment(WIZARD_UNDELIVERED_INPUT_TIME).format('h:mm a')}IOB3.18 ULoop modeBolus TypeStandardRecommended25.0 UUndelivered2.70 UDelivered22.3 U`)
  await checkDailyViewMobileDrawer(`wizard_group_${WIZARD_POSITIVE_OVERRIDE_ID}`, `Meal8:45 pmCarbs100 gEntered at${moment(WIZARD_POSITIVE_OVERRIDE_INPUT_TIME).format('h:mm a')}IOB3.12 ULoop modeBolus TypeStandardRecommended14.35 UOverride+5.00 UDelivered19.35 U`)
  await checkDailyViewMobileDrawer(`wizard_group_${WIZARD_WITHOUT_BOLUS_ID}`, `Meal9:10 pmCarbs30 gEntered at${moment(WIZARD_INPUT_TIME).format('h:mm a')}No bolus recommended`)
}

export const checkDailyViewMobileAutoMealDrawer = async () => {
  await checkDailyViewMobileDrawer(`autoMeal_group_${AUTO_MEAL_EVENT_ID}`, 'Meal5:30 pmAuto Meal')
}

export const checkDailyViewMobileBasalDrawers = async () => {
  await checkDailyViewMobileDrawer(`basal_group_${BASAL_LOOP_MODE_ON_ID}`, 'Basal rate6:30 pmEnd time6:30 pmLoop modeONDelivered0.80 U/h')
  await checkDailyViewMobileDrawer(`basal_group_${BASAL_LOOP_MODE_OFF_ID}`, 'Basal rate6:31 pmEnd time6:31 pmLoop modeOFFDelivered0.20 U/h')
  await checkDailyViewMobileDrawer(`basal_group_${BASAL_TEMP_ID}`, 'Basal rate6:32 pmEnd time6:32 pmTemp basalDelivered0.30 U/h')
}

export const checkDailyViewMobileNote = async () => {
  const note = await screen.findByTestId(`note_group_${NOTE_ID}`, {}, { timeout: 3000 })
  // A tap opens the note dialog only: no tooltip on mouseover or click
  await userEvent.hover(note)
  expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument()

  fireEvent.click(note)
  const dialog = await screen.findByTestId('view-note-dialog')
  expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument()

  await userEvent.click(within(dialog).getByTestId('close-button'))
  expect(screen.queryByTestId('view-note-dialog')).not.toBeInTheDocument()
}

export const checkDailyViewMobileConfidentialMode = async () => {
  const confidentialMode = await screen.findByTestId(`poolBG_confidential_group_${CONFIDENTIAL_MODE_ID}`, {}, { timeout: 3000 })
  // A tap on a confidential mode zone does nothing: no tooltip on mouseover or click, no drawer
  await userEvent.hover(confidentialMode)
  expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument()

  fireEvent.click(confidentialMode)
  expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument()
  expect(screen.queryByTestId('daily-drawer')).not.toBeInTheDocument()

  // Nor the CBG tooltip, even if a reading is close to the zone
  const zone = confidentialMode.querySelector('rect')!
  const clientX = Number(zone.getAttribute('x')) + Number(zone.getAttribute('width')) / 2
  fireEvent.touchStart(confidentialMode, { touches: [{ clientX, clientY: 200 }] })
  fireEvent.touchEnd(confidentialMode, { touches: [] })
  expect(screen.queryByTestId('cbg-touch-tooltip')).not.toBeInTheDocument()
}

/**
 * @returns The touch position on the CBG circle (in jsdom, the touch x is the x in the chart)
 */
const getCbgTouch = (cbgId: string): { clientX: number, clientY: number } => {
  return { clientX: Number(screen.getByTestId(`cbg_group_${cbgId}`).getAttribute('cx')), clientY: 200 }
}

export const checkDailyViewMobileCbgTouchTooltip = async () => {
  const cbg = await screen.findByTestId(`cbg_group_${CBG_ID}`, {}, { timeout: 3000 })
  const nextCbgTouch = getCbgTouch('cbg_2022-08-08T16:00:00')

  // A hover without a tap (emulated by touch browsers) opens nothing
  await userEvent.hover(cbg)
  expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument()
  expect(screen.queryByTestId('cbg-touch-tooltip')).not.toBeInTheDocument()

  // A long-press shows the reading under the finger, then the label follows the finger
  fireEvent.touchStart(cbg, { touches: [getCbgTouch(CBG_ID)] })
  expect(await screen.findByTestId('cbg-touch-tooltip')).toHaveTextContent('189mg/dL5:30 pm')
  // The chart doesn't pan and the page doesn't scroll
  expect(fireEvent.touchMove(cbg, { touches: [nextCbgTouch] })).toBe(false)
  expect(screen.getByTestId('cbg-touch-tooltip')).toHaveTextContent('117mg/dL6:00 pm')
  fireEvent.touchEnd(cbg, { touches: [] })
  expect(screen.getByTestId('cbg-touch-tooltip')).toBeVisible()
  // The label lets the touches through: touching it closes it
  expect(within(screen.getByTestId('cbg-touch-tooltip')).getByRole('tooltip')).toHaveStyle('pointer-events: none')
  expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument()

  // The next touch closes it
  fireEvent.touchStart(document.body, { touches: [{ clientX: 0, clientY: 0 }] })
  fireEvent.touchEnd(document.body, { touches: [] })
  expect(screen.queryByTestId('cbg-touch-tooltip')).not.toBeInTheDocument()

  // A tap shows the nearest reading
  fireEvent.touchStart(cbg, { touches: [nextCbgTouch] })
  fireEvent.touchEnd(cbg, { touches: [] })
  expect(screen.getByTestId('cbg-touch-tooltip')).toHaveTextContent('117mg/dL6:00 pm')
  // The mouse events emulated by touch browsers after the tap don't close it
  fireEvent.mouseOut(cbg)
  fireEvent.mouseOver(screen.getByTestId('cbg_group_cbg_2022-08-08T16:00:00'))
  expect(screen.getByTestId('cbg-touch-tooltip')).toHaveTextContent('117mg/dL6:00 pm')
  expect(screen.queryByTestId('tooltip')).not.toBeInTheDocument()

  // A resize (e.g. a rotation of the screen) re-creates the chart: the position of the tooltip is outdated, so it is closed
  resizeElement(screen.getByTestId('tidelineContainer').parentElement!, 500, 300)
  expect(cbg).not.toBeInTheDocument()
  expect(screen.getByTestId(`cbg_group_${CBG_ID}`)).toBeInTheDocument()
  expect(screen.queryByTestId('cbg-touch-tooltip')).not.toBeInTheDocument()
}

export const checkDailyViewNarrowWindowCbgTooltip = async () => {
  const cbg = await screen.findByTestId(`cbg_group_${CBG_ID}`, {}, { timeout: 3000 })

  // With a mouse, a tap only opens the hover tooltip (the browser emulates the mouseover)
  fireEvent.touchStart(cbg, { touches: [getCbgTouch(CBG_ID)] })
  fireEvent.touchEnd(cbg, { touches: [] })
  await userEvent.hover(cbg)
  expect(screen.getByTestId('tooltip')).toBeVisible()
  expect(screen.queryByTestId('cbg-touch-tooltip')).not.toBeInTheDocument()
}

export const checkDailyViewMobileTimeChangeDrawers = async () => {
  await checkDailyViewMobileDrawer(`timechange_${PARIS_TIMEZONE}_${PARIS_TIMEZONE}`, 'Time Change2:59 amPrevious time2:00 amNew time2:59 am')
  await checkDailyViewMobileDrawer(`timechange_${PARIS_TIMEZONE}_${DUBLIN_TIMEZONE}`, 'Timezone Change10:30 pmPrevious time11:30 pmEurope/ParisNew time10:30 pmEurope/Dublin')
}

export const checkDailyViewMobileIobDrawer = async () => {
  await checkDailyViewMobileDrawer(`iob_group_${IOB_ID}`, 'Active insulin5:30 pmInsulin on board (IOB)Insulin25.00 U')
}

export const checkDailyViewMobileBolusLegendDrawer = async () => {
  const legendButton = await screen.findByTestId('poolBolus_legend_button', {}, { timeout: 3000 })
  fireEvent.click(legendButton)
  expect(screen.getByTestId('daily-drawer')).toHaveTextContent('Bolus & CarbohydratesCarbohydratesCarbsRescue carbsBolusMealAuto MealCorrectionManualPenUndeliveredOverride')

  await userEvent.click(screen.getByTestId('daily-drawer-close-button'))
  await waitFor(() => {
    expect(screen.queryByTestId('daily-drawer')).not.toBeInTheDocument()
  })
}

export const checkDailyViewMobileRescueCarbsDrawers = async () => {
  await checkDailyViewMobileDrawer(`carb_group_${CARB_ID}`, 'Rescue carbs2:00 pmRecommended16 gConfirmed15 g')
}

export const checkDailyViewMobileEventsSuperpositionDrawer = async () => {
  fireEvent.click(screen.getByTestId(`eventSuperposition_group_${EVENT_SUPERPOSITION_ALARM_EVENT_MEDISAFE_OCCLUSION_ID}`))
  expect(screen.queryByTestId(`events-superposition-popover-${EVENT_SUPERPOSITION_ALARM_EVENT_MEDISAFE_OCCLUSION_ID}`)).not.toBeInTheDocument()

  const alarmEventMedisafeOcclusionContent = 'Alarm 910043:00 pmOcclusionAn occlusion was detected, which means that insulin delivery is not working at all or is restricted.Occurred multiple times with a frequency of 30 minutes or less:at 3:02 pm'
  const warmupContent = 'Sensor warmup3:05 pmSession end9:00 pm'
  const alarmEventUrgentLowSoonContent = 'Alert 101123:10 pmUrgent low soonThe transmitter predicts that your glucose will be at or below 55 mg/dL in 20 minutes.IMPORTANT: this alert is triggered only if loop mode is OFF.'
  const reservoirChangeContent = 'Pump3:15 pmCartridge change'
  const alarmEventSuddenRiseInGlycemiaContent = 'Alert 201023:20 pmRapid rise in glycemiaA sudden rise in glycemia was detected.IMPORTANT: this alert is triggered only if loop mode is ON.'
  const parameterChangeContent = 'Settings change3:25 pmAggressiveness for lunch110→100%'
  expect(screen.getByTestId('daily-drawer')).toHaveTextContent(`${alarmEventMedisafeOcclusionContent}${warmupContent}${alarmEventUrgentLowSoonContent}${reservoirChangeContent}${alarmEventSuddenRiseInGlycemiaContent}${parameterChangeContent}`)

  await userEvent.click(screen.getByTestId('daily-drawer-close-button'))
  await waitFor(() => {
    expect(screen.queryByTestId('daily-drawer')).not.toBeInTheDocument()
  })
}

export const checkDailyViewMobileAlarmEventDrawers = async () => {
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G6_HYPERGLYCEMIA_ID}`, 'Alert 101132:00 amYour glucose is highG6 readings are above a configurable threshold (250 mg/dL by default).IMPORTANT: this alert is triggered only if loop mode is OFF.Occurred multiple times with a frequency of 30 minutes or less:at 2:10 am')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G6_HYPOGLYCEMIA_ID}`, 'Alarm 120003:00 amUrgent LowYour glycemia is below 55 mg/dL.IMPORTANT this alarm is triggered only if loop mode is OFF.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_INSIGHT_EMPTY_INSULIN_CARTRIDGE_ID}`, 'Alarm 710023:30 amCartridge emptyThere is no insulin left in the cartridge. Insert a new cartridge.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_INSIGHT_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 710014:00 amPump empty batteryThe battery in your pump is dead. Insert a new battery.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_INSIGHT_HYPOGLYCEMIA_ID}`, 'Alert 101174:30 amHypoglycemia alertG6 readings are below a configurable threshold (70 mg/dL by default).IMPORTANT: this alert is triggered only if loop mode is OFF.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_INSIGHT_INCOMPATIBLE_ACTIONS_ON_PUMP_ID}`, 'Alarm 710035:00 amIncompatible actions on the pumpSome actions on the pump are not supported. Loop mode is now off and cannot be restarted for up to 3 hours.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_INSIGHT_INSULIN_CARTRIDGE_EXPIRED_ID}`, 'Alarm 710205:30 amInsulin cartridge expiredInsulin cartridge has expired. Insert a new cartridge.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_INSIGHT_OCCLUSION_ID}`, 'Alarm 710046:00 amOcclusionThe insulin cannot flow freely. Change the complete infusion set. If the message occurs again, change the cartridge as well.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_KALEIDO_EMPTY_INSULIN_CARTRIDGE_ID}`, 'Alarm 410026:30 amEmpty insulin cartridgeYour pump stopped because the insulin cartridge is empty.The pump can no longer deliver insulin.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_KALEIDO_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 410017:00 amEmpty pump batteryThe pump will stop because its battery is empty.The pump can no longer deliver insulin.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_KALEIDO_INSULIN_CARTRIDGE_EXPIRED_ID}`, 'Alarm 410037:30 amInsulin cartridge expiredYour pump stopped because the insulin cartridge has expired.The pump can no longer deliver insulin.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_KALEIDO_OCCLUSION_ID}`, 'Alarm 410048:00 amOcclusionThe pump stopped because it has detected an occlusion.The pump can no longer deliver insulin.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G6_LONG_HYPERGLYCEMIA_ID}`, 'Alarm 150008:30 amYour glucose is highHyperglycemia during a period')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_LONG_HYPOGLYCEMIA_ID}`, 'Alarm 240009:00 amUrgent LowYour G6 reading has been below 60 mg/dL for at least 25 minutes.IMPORTANT: this alarm is triggered only if loop mode is ON.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_NO_READINGS_HYPOGLYCEMIA_RISK_ID}`, 'Alert 201009:30 amNo glucose readings for over 15 minutes. Risk of hypoglycemia.The system has not received any G6 reading for 15 minutes. However, the last known G6 reading was less than 100 mg/dL.IMPORTANT: this alert is triggered only if loop mode is ON.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G6_SENSOR_SESSION_EXPIRED_ID}`, 'Alarm 1100010:00 amSensor session expiredThe sensor session has expired.IMPORTANT: If loop mode was ON, it will stop within the next 30 minutes.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_SUDDEN_RISE_IN_GLYCEMIA_ID}`, 'Alert 2010210:30 amRapid rise in glycemiaA sudden rise in glycemia was detected.IMPORTANT: this alert is triggered only if loop mode is ON.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G6_URGENT_LOW_SOON_ID}`, 'Alert 1011211:00 amUrgent low soonThe transmitter predicts that your glucose will be at or below 55 mg/dL in 20 minutes.IMPORTANT: this alert is triggered only if loop mode is OFF.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_DANA_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 5100111:30 amPump battery emptyThe pump battery is empty.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_DANA_EMPTY_RESERVOIR_ID}`, 'Alarm 5100212:00 pmReservoir emptyThere is no insulin left in the reservoir.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_DANA_INCOMPATIBLE_ACTIONS_ON_PUMP_ID}`, 'Alarm 5100312:30 pmIncompatible action on the pumpCertain actions on the pump are not supported. Loop mode is now OFF and cannot be restarted for up to 3 hours.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_DANA_OCCLUSION_ID}`, 'Alarm 510041:00 pmOcclusionAn occlusion was detected, which means that insulin delivery is not working at all or is restricted.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_MEDISAFE_EMPTY_PUMP_BATTERY_ID}`, 'Alarm 910011:30 pmPump battery emptyThe pump battery is empty.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_MEDISAFE_EMPTY_RESERVOIR_ID}`, 'Alarm 910022:00 pmReservoir emptyThere is no insulin left in the reservoir.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_MEDISAFE_OCCLUSION_ID}`, 'Alarm 910042:30 pmOcclusionAn occlusion was detected, which means that insulin delivery is not working at all or is restricted.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G7_BRIEF_SENSOR_ISSUE}`, 'Alert A01093:30 pmBrief sensor issue.Temporary issue with the sensor.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G7_GRACE_PERIOD_EXPIRED}`, 'Alarm A10004:00 pmGrace period expiredYour sensor\'s grace period has expired.IMPORTANT: if loop mode was ON, it has been turned OFF.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G7_HYPERGLYCEMIA_ID}`, 'Alert A01154:30 pmHigh glucose in open loopYour sensor reading is at or above the level you set.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G7_HYPOGLYCEMIA_ID}`, 'Alarm A20005:00 pmUrgent LowYour sensor reading is 55 mg/dL or lower.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G7_LONG_HYPERGLYCEMIA_ID}`, 'Alarm A50005:30 pmProlonged hyperglycemiaYour glucose readings have been above 320 mg/dL for 90 minutes or more.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G7_SENSOR_FAILED_ID}`, 'Alarm A30009:00 pmSensor failedThe sensor has failed. You will not receive readings until you start a new sensor. Loop mode has been turned OFF.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G7_SENSOR_SESSION_EXPIRED_ID}`, 'Alert A01219:30 pmSensor expired - grace period startingThe sensor has expired and your grace period has started.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G7_SIGNAL_LOSS_ID}`, 'Alert A010810:00 pmSignal loss in open loopLost communication with the sensor.')
  await checkDailyViewMobileDrawer(`alarmEvent_group_${ALARM_EVENT_G7_URGENT_LOW_SOON_ID}`, 'Alert A010210:30 pmUrgent low soon in open loopYour glucose is expected to drop below 55 mg/dL within the next 20 minutes.')
}

export const checkDailyViewMobileNavigation = async (router: Router) => {
  // The arrows navigate by 24 hours, from the most recent hours (centered on 17:30 UTC)
  await userEvent.click(screen.getByTestId('button-nav-back'))
  await checkDailyViewCenterDate(router, '2022-08-07T17:30:00.000Z')
  expect(screen.getByTestId('button-nav-next')).toBeEnabled()
  expect(screen.getByTestId('button-nav-mostrecent')).toBeEnabled()
  // Still only 4 hours displayed after panning
  checkDailyViewXAxisVisibleTicks('6:00 pm7:00 pm8:00 pm9:00 pm')

  // We can't go before the start of the data (centered on 00:00 UTC)
  await userEvent.click(screen.getByTestId('button-nav-back'))
  await checkDailyViewCenterDate(router, '2022-08-07T00:00:00.000Z')

  await userEvent.click(screen.getByTestId('button-nav-next'))
  await checkDailyViewCenterDate(router, '2022-08-08T00:00:00.000Z')
  expect(screen.getByTestId('button-nav-next')).toBeEnabled()

  // We can't go after the most recent hours
  await userEvent.click(screen.getByTestId('button-nav-next'))
  await checkDailyViewCenterDate(router, '2022-08-08T17:30:00.000Z')
  checkDailyViewAtMostRecentData()

  await userEvent.click(screen.getByTestId('button-nav-back'))
  await checkDailyViewCenterDate(router, '2022-08-07T17:30:00.000Z')
  await userEvent.click(screen.getByTestId('button-nav-mostrecent'))

  // 4 hours ending 30 minutes after the most recent datum (19:00 UTC)
  await checkDailyViewCenterDate(router, '2022-08-08T17:30:00.000Z')
  checkDailyViewAtMostRecentData()
}

/**
 * @param touches The fingers at the start of the swipe, each one then moves by dx and dy
 * @returns false if the page scroll was blocked (touchmove default prevented)
 */
const swipeDailyChart = (dx: number, dy: number, touches = [{ clientX: 200, clientY: 200 }]): boolean => {
  const chart = document.getElementById('tidelineMainSVG')
  fireEvent.touchStart(chart, { touches })
  const isPageScrollAllowed = fireEvent.touchMove(chart, {
    touches: touches.map(({ clientX, clientY }) => ({ clientX: clientX + dx, clientY: clientY + dy }))
  })
  fireEvent.touchEnd(chart, { touches: [] })
  return isPageScrollAllowed
}

export const checkDailyViewMobileSwipe = async (router: Router) => {
  // A vertical swipe scrolls the page, the chart doesn't move
  expect(swipeDailyChart(5, 100)).toBe(true)
  // A swipe with 2 fingers is ignored
  expect(swipeDailyChart(100, 0, [{ clientX: 100, clientY: 200 }, { clientX: 300, clientY: 200 }])).toBe(true)
  await checkDailyViewCenterDate(router, '2022-08-08T17:30:00.000Z')
  checkDailyViewAtMostRecentData()

  // A horizontal swipe to the right pans the chart to earlier hours, and the page doesn't scroll
  expect(swipeDailyChart(100, 5)).toBe(false)
  await checkDailyViewCenterDate(router, '2022-08-08T16:30:00.000Z')
  checkDailyViewXAxisVisibleTicks('5:00 pm6:00 pm7:00 pm8:00 pm')
  expect(screen.getByTestId('button-nav-next')).toBeEnabled()

  // A swipe to the left past the most recent hours stops on them
  expect(swipeDailyChart(-1000, 0)).toBe(false)
  await checkDailyViewCenterDate(router, '2022-08-08T17:30:00.000Z')
  checkDailyViewAtMostRecentData()

  const chart = document.getElementById('tidelineMainSVG')
  // A horizontal swipe is ignored if the browser already scrolls the page (touchmove not cancelable)
  fireEvent.touchStart(chart, { touches: [{ clientX: 200, clientY: 200 }] })
  fireEvent.touchMove(chart, { touches: [{ clientX: 300, clientY: 200 }], cancelable: false })
  fireEvent.touchMove(chart, { touches: [{ clientX: 350, clientY: 200 }] })
  fireEvent.touchEnd(chart, { touches: [] })
  await checkDailyViewCenterDate(router, '2022-08-08T17:30:00.000Z')
  checkDailyViewAtMostRecentData()

  // A second finger during a horizontal swipe ends the pan
  fireEvent.touchStart(chart, { touches: [{ clientX: 200, clientY: 200 }] })
  fireEvent.touchMove(chart, { touches: [{ clientX: 300, clientY: 200 }] })
  expect(screen.getByTestId('button-nav-back')).toBeDisabled()
  fireEvent.touchStart(chart, { touches: [{ clientX: 300, clientY: 200 }, { clientX: 100, clientY: 200 }] })
  await checkDailyViewCenterDate(router, '2022-08-08T16:30:00.000Z')
  expect(screen.getByTestId('button-nav-back')).toBeEnabled()
  // The fingers moving after that don't pan the chart
  expect(fireEvent.touchMove(chart, { touches: [{ clientX: 400, clientY: 200 }, { clientX: 200, clientY: 200 }] })).toBe(true)
  fireEvent.touchEnd(chart, { touches: [] })
  await checkDailyViewCenterDate(router, '2022-08-08T16:30:00.000Z')

  expect(swipeDailyChart(-1000, 0)).toBe(false)
  await checkDailyViewCenterDate(router, '2022-08-08T17:30:00.000Z')
  checkDailyViewAtMostRecentData()
}

/**
 * @param expectedStats The expected text content of each stat widget, by test id
 */
const checkDailyStats = async (expectedStats: Record<string, string>) => {
  // The stats are updated after the end of the chart transition
  await waitFor(() => {
    const patientStatistics = within(screen.getByTestId('patient-statistics'))
    Object.entries(expectedStats).forEach(([testId, expectedTextContent]) => {
      expect(patientStatistics.getByTestId(testId)).toHaveTextContent(expectedTextContent)
    })
  }, { timeout: 3000 })
}

// All the data of August 8, same stats as on desktop
const MOST_RECENT_DAILY_STATS = {
  'time-in-range-chart': 'Time In Range10m13%5m7%15m20%20m27%25m33%<5454-7070-180180-250>250mg/dL',
  'time-in-tight-range-chart': 'Time In Tight Range15m20%70-140mg/dL',
  'total-carbs-stat': 'Total of declared carbs360gMeal carbs345gRescue carbs15g',
  'container-insulin-stats': 'Total Delivered Insulin72.7UMeal bolus83.6 %60.8UBasal & correction bolus4 %2.9UManual bolus7 %5.1UPen bolus5.6 %4.1U',
  'loop-mode-stat': 'Time In Loop ModeONOFF0%1s100%6m',
  'average-glucose-stat': 'Avg. Glucose (CGM)mg/dL101',
  'cbg-standard-deviation-stat': 'Standard Deviation (22-180)mg/dL79',
  'coefficient-of-variation-stat': 'CV (CGM)78%'
}

export const checkDailyViewTotalInsulinStatWidget = async () => {
  await checkTotalInsulinStatWidget(MOST_RECENT_DAILY_STATS['container-insulin-stats'])
}

export const checkDailyViewMobileStats = async (router: Router) => {
  // Most recent hours (15:30-19:30 UTC displayed): the stats cover 05:30 UTC to 05:30 UTC the next day,
  // so they include all the data of August 8
  await checkDailyStats(MOST_RECENT_DAILY_STATS)

  // 24 hours before (15:30-19:30 UTC displayed): no data is displayed, but the stats still include
  // the only data of August 7, a CGM value (189 mg/dL) at 12:00 UTC, within 12 hours of the center of the view
  await userEvent.click(screen.getByTestId('button-nav-back'))
  await checkDailyViewCenterDate(router, '2022-08-07T17:30:00.000Z')
  await checkDailyStats({
    'time-in-range-chart': 'Time In Range0m0%5m100%0m0%0m0%0m0%<5454-7070-180180-250>250mg/dL',
    'time-in-tight-range-chart': 'Time In Tight Range0m0%70-140mg/dL',
    'total-carbs-stat': 'Total of declared carbs--Meal carbs--Rescue carbs--',
    'container-insulin-stats': 'Total Delivered Insulin--Meal bolus-- %0UBasal & correction bolus-- %0U',
    'loop-mode-stat': 'Time In Loop ModeONOFF----',
    'average-glucose-stat': 'Avg. Glucose (CGM)mg/dL189',
    'cbg-standard-deviation-stat': 'Standard Deviationmg/dL--',
    'coefficient-of-variation-stat': 'CV (CGM)--'
  })

  await userEvent.click(screen.getByTestId('button-nav-mostrecent'))
  await checkDailyViewCenterDate(router, '2022-08-08T17:30:00.000Z')
  await checkDailyStats(MOST_RECENT_DAILY_STATS)
}

export const checkDailyViewMobileCalendarSelection = async (router: Router) => {
  // The calendar can't be opened during the chart transition
  await waitFor(() => {
    expect(screen.getByTestId('daily-chart-title-date')).toBeEnabled()
  })
  await userEvent.click(screen.getByTestId('daily-chart-title-date'))
  const calendarDialog = within(screen.getByRole('dialog'))
  await userEvent.click(calendarDialog.getByTestId('button-calendar-day-2022-08-07'))
  await userEvent.click(calendarDialog.getByRole('button', { name: 'Ok' }))

  // The 4 hours from 7AM to 11AM (Europe/Paris) of the selected day
  await checkDailyViewCenterDate(router, '2022-08-07T07:00:00.000Z')
}

const getScrollBarThumb = (): HTMLElement => screen.getByTestId('scrollBar_thumb')

const getScrollBarThumbX = (): number => Number(getScrollBarThumb().getAttribute('x'))

const checkDailyScrollBar = () => {
  const scrollBar = document.getElementById('tidelineScrollNav') as HTMLElement
  expect(within(scrollBar).getByTestId('scrollBar_gutter')).toBeInTheDocument()
  expect(within(scrollBar).getByTestId('scrollBar_thumb')).toBeInTheDocument()
}

// The navigation buttons are disabled while the view pans
const clickDailyNavButton = async (testId: string) => {
  const button = screen.getByTestId(testId)
  await waitFor(() => expect(button).toBeEnabled())
  await userEvent.click(button)
}

export const checkDailyScrollBarFollowsNavigation = async () => {
  checkDailyScrollBar()
  const mostRecentX = getScrollBarThumbX()

  await clickDailyNavButton('button-nav-back')
  await waitFor(() => expect(getScrollBarThumbX()).toBeLessThan(mostRecentX))
  await waitFor(() => expect(screen.getByTestId('button-nav-back')).toBeEnabled())
  const previousDayX = getScrollBarThumbX()

  await clickDailyNavButton('button-nav-back')
  await waitFor(() => expect(getScrollBarThumbX()).toBeLessThan(previousDayX))

  await clickDailyNavButton('button-nav-mostrecent')
  // More than a day away, the pan lasts 1 s
  await waitFor(() => expect(getScrollBarThumbX()).toBe(mostRecentX), { timeout: 3000 })
}

export const checkDailyScrollBarDrag = async () => {
  const title = screen.getByTestId('daily-chart-title-date')
  expect(title).toHaveTextContent('Wed, Jan 15, 2020')

  // Drag the thumb past the left end of the bar: it stops on the oldest data
  fireEvent.mouseDown(getScrollBarThumb(), { view: window, clientX: 600, clientY: 0 })
  fireEvent.mouseMove(window, { view: window, clientX: 0, clientY: 0 })
  fireEvent.mouseUp(window, { view: window, clientX: 0, clientY: 0 })

  // The left end of the bar is the axis gutter
  await waitFor(() => expect(getScrollBarThumbX()).toBe(35))
  await waitFor(() => expect(title).toHaveTextContent('Wed, Jan 1, 2020'))
}

export const checkDailyViewChartsDblg1 = () => {
  checkDailyViewChartsCommon()
  checkDailyViewXAxis()

  expect(screen.queryByTestId('poolIob-chart-label')).not.toBeInTheDocument()

  const bolusChartLegend = screen.getByTestId('poolBolus_legend_bolus')
  expect(bolusChartLegend).not.toHaveTextContent('Auto Meal')
}

export const checkDailyViewChartsDblg2 = () => {
  checkDailyViewChartsCommon()
  checkPoolBackground('poolIob')

  const iobChartLabel = screen.getByTestId('poolIob-chart-label')
  expect(iobChartLabel).toHaveTextContent('Active insulin (U)')

  // No TotalDailyInsulin pump parameter is set in this data, so the guideline falls back to the default max IOB value (45)
  expect(screen.getByTestId('poolIob_guideline_chips')).toHaveTextContent('45')

  const bolusChartLegend = screen.getByTestId('poolBolus_legend_bolus')
  expect(bolusChartLegend).toHaveTextContent('Auto Meal')
}

export const checkDailyTimeInRangeStatsWidgetsMgdl = async () => {
  const patientStatistics = within(await screen.findByTestId('patient-statistics', {}, { timeout: 3000 }))
  checkDailyTimeInRangeStatsWidgetsPercentages(patientStatistics)
  expect(patientStatistics.getByTestId('timeInRange-stats-legends')).toHaveTextContent('<5454-7070-180180-250>250mg/dL')

  expect(patientStatistics.getByTestId('cbg-percentage-stat-tightRange-timeInTightRange')).toHaveTextContent('15m20%')
  expect(patientStatistics.getByTestId('timeInTightRange-stats-legends')).toHaveTextContent('70-140mg/dL')
}

export const checkDailyTimeInRangeStatsWidgetsMmolL = async () => {
  const patientStatistics = within(await screen.findByTestId('patient-statistics', {}, { timeout: 3000 }))
  checkDailyTimeInRangeStatsWidgetsPercentages(patientStatistics)
  expect(patientStatistics.getByTestId('timeInRange-stats-legends')).toHaveTextContent('<33-44-1010-14>14mmol/L')

  expect(patientStatistics.getByTestId('cbg-percentage-stat-tightRange-timeInTightRange')).toHaveTextContent('15m20%')
  expect(patientStatistics.getByTestId('timeInTightRange-stats-legends')).toHaveTextContent('4-8mmol/L')
}

export const checkTotalCarbsStatContent = async () => {
  const patientStatistics = within(await screen.findByTestId('patient-statistics', {}, { timeout: 3000 }))
  expect(patientStatistics.getByTestId('total-carbs-stat')).toHaveTextContent('Total of declared carbs360gMeal carbs345gRescue carbs15g')
}

export const checkTimeChangeIndicator = async () => {
  expect(await screen.findByTestId(`basal_group_${BASAL_TIME_CHANGE_INITAL_TIME_ID}`, {}, { timeout: 3000 })).toBeVisible() // This is used to wait for the container to be fully initialized
  await checkTidelineContainerElementTooltip(`timechange_${PARIS_TIMEZONE}_${PARIS_TIMEZONE}`, 'Time Change2:59 amPrevious time2:00 amNew time2:59 am')
  await checkTidelineContainerElementTooltip(`timechange_${PARIS_TIMEZONE}_${DUBLIN_TIMEZONE}`, 'Timezone Change10:30 pmPrevious time11:30 pmEurope/ParisNew time10:30 pmEurope/Dublin')
}

const checkDailyTimeInRangeStatsWidgetsPercentages = (patientStatistics: BoundFunctions<typeof queries>) => {
  expect(patientStatistics.getByTestId('cbg-percentage-stat-veryHigh-timeInRange')).toHaveTextContent('10m13%')
  expect(patientStatistics.getByTestId('cbg-percentage-stat-high-timeInRange')).toHaveTextContent('5m7%')
  expect(patientStatistics.getByTestId('cbg-percentage-stat-target-timeInRange')).toHaveTextContent('15m20%')
  expect(patientStatistics.getByTestId('cbg-percentage-stat-low-timeInRange')).toHaveTextContent('20m27%')
  expect(patientStatistics.getByTestId('cbg-percentage-stat-veryLow-timeInRange')).toHaveTextContent('25m33%')
}

export const checkTimeInRangeDefaultStats = async () => {
  const TIRDT1 = within(await screen.findByTestId('time-in-range-dt1-chart'))
  expect(await screen.findByText('70-180', {}, { timeout: 3000 })).toBeVisible()
  expect(TIRDT1.getByTestId('cbg-percentage-stat-timeInRangeDt1-timeInRangeDt1')).toHaveTextContent('15m20%')
}

export const checkGlucoseChartYAxis = () => {
  expect(screen.getByTestId('poolBG_guideline_chips')).toHaveTextContent('70180120')
}

export const checkGlucoseChartYAxisAtDate = () => {
  expect(screen.getByTestId('poolBG_guideline_chips')).toHaveTextContent('70180100')
}

export const checkGlucoseChartTarget = (targetValue: number) => {
  expect(screen.getByTestId(`poolBG_guidelines_line_d3-line-bg-target_${targetValue}`)).toBeInTheDocument()
  // getByTestId fails if the chip is drawn more than once
  expect(screen.getByTestId(`poolBG_guidelines_chip_d3-line-bg-target_${targetValue}`)).toHaveTextContent(`${targetValue}`)
}

export const checkBolusChartYAxisForSmallBoluses = () => {
  expect(screen.getByTestId('poolBolus_guideline_chips')).toHaveTextContent('15')
  // Check that the next tick (10) is not visible
  expect(screen.getByTestId('poolBolus_guideline_chips')).not.toHaveTextContent('1510')
}

export const checkBolusAndGlucoseChartGuidelinesRecomputedAfterNewDayData = async () => {
  // The Bolus guideline ladder must grow to cover the newly loaded, much bigger bolus
  await waitFor(() => {
    expect(screen.getByTestId('poolBolus_guideline_chips')).toHaveTextContent('151020304050')
  }, { timeout: 10000 })

  // The BG "very high" guideline must appear, now that a loaded CBG value crosses it
  expect(screen.getByTestId('poolBG_guideline_chips')).toHaveTextContent('70180250')
}
