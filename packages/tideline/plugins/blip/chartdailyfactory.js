/*
 * == BSD2 LICENSE ==
 * Copyright (c) 2014, Tidepool Project
 * Copyright (c) 2022, Diabeloop
 *
 * This program is free software; you can redistribute it and/or modify it under
 * the terms of the associated License, which is identical to the BSD 2-Clause
 * License as published by the Open Source Initiative at opensource.org.
 *
 * This program is distributed in the hope that it will be useful, but WITHOUT
 * ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS
 * FOR A PARTICULAR PURPOSE. See the License for more details.
 *
 * You should have received a copy of the License along with this program; if
 * not, you can obtain one from Tidepool Project at tidepool.org.
 * == BSD2 LICENSE ==
 */

import * as d3 from 'd3'
import {
  createYAxisBasal,
  createYAxisBG,
  createYAxisBolus,
  createYAxisIob,
  getBasalGuidelines,
  getBgGuidelines,
  getBolusGuidelines,
  getDataWithoutSuperpositionEvents,
  getIobGuidelines,
  getSuperpositionEvents,
  getTargetValueAtDate,
  isDBLG2,
  plotAlarmEvent,
  plotBasal,
  plotBasalLabel,
  plotBasalLegend,
  plotBgLabel,
  plotBgLegend,
  plotBolus,
  plotBolusLabel,
  plotBolusLegend,
  plotBolusLegendButton,
  plotCarbsLegend,
  plotCbg,
  plotConfidentialMode,
  plotDailyXAxis,
  plotDeviceParameterChange,
  plotEatingShortly,
  plotEventsLabel,
  plotEventSuperposition,
  plotGuidelines,
  plotIob,
  plotIobLabel,
  plotMeal,
  plotNewNoteButton,
  plotNightMode,
  plotNote,
  plotPhysicalActivity,
  plotPoolBackground,
  plotRescueCarbs,
  plotReservoirChange,
  plotSmbg,
  plotTimeZoneChange,
  plotWarmUp,
  plotZenMode
} from 'dumb'
import { EventEmitter } from 'events'
import _ from 'lodash'
import moment from 'moment-timezone'

import { MGDL_UNITS, MS_IN_DAY, TimeService } from 'medical-domain'
import oneDay from '../../js/oneday'

import Pool from '../../js/pool'

/** The duration (in ms) displayed in the daily chart on mobile devices */
const MOBILE_DAILY_VISIBLE_DURATION = 4 * TimeService.MS_IN_HOUR
/** The duration (in ms) displayed in the daily chart on larger screens */
const DEFAULT_DAILY_VISIBLE_DURATION = MS_IN_DAY

/**
 * @param {boolean} isMobile
 * @returns {number} The duration (in ms) displayed in the daily chart
 */
export const getDailyVisibleDuration = (isMobile) => isMobile ? MOBILE_DAILY_VISIBLE_DURATION : DEFAULT_DAILY_VISIBLE_DURATION
/** No minimum width on mobile devices: the chart takes the whole screen width */
const MOBILE_MIN_WIDTH = 0
const DEFAULT_MIN_WIDTH = 640
/** No left gutter on mobile devices: the guideline chips are drawn inside the chart */
const MOBILE_AXIS_GUTTER = 0
/** Space between the chart titles/legends and the sides of the screen, on mobile devices */
const MOBILE_LABELS_MARGIN = 8

/**
 * @typedef {import('../../js/tidelinedata').default } MedicalDataService
 * @typedef {import('../../js/pool').default } Pool
 */

/**
 * Create a 'One Day' chart object that is a wrapper around Tideline components
 * @param {HTMLElement} parentElement The div parent element
 * @param {MedicalDataService} tidelineData
 * @param {number} epochLocation
 * @param {object} options
 * @returns {function}
 */
function chartDailyFactory(parentElement, tidelineData, epochLocation, options = {}) {
  const defaults = {
    bgUnits: MGDL_UNITS,
    labelBaseline: 4,
    timePrefs: {
      timezoneAware: false,
      timezoneName: 'UTC'
    },
    trackMetric: _.noop,
    isMobile: false
  }
  _.defaults(options, defaults)

  if (!(parentElement instanceof HTMLElement)) {
    throw new Error('Sorry, you must provide a DOM element! :(')
  }

  const { isMobile } = options
  const minWidth = isMobile ? MOBILE_MIN_WIDTH : DEFAULT_MIN_WIDTH
  const width = Math.max(minWidth, parentElement.offsetWidth)
  const height = Math.max(480, parentElement.offsetHeight)
  const emitter = new EventEmitter()
  // set up bgClasses for current observed patient data
  // this assignment allows us to set the Y axis value for BG depending on patient data (profile)
  tidelineData.opts.bgClasses = options.bgClasses

  const chart = oneDay(emitter, {
    ...options,
    minWidth,
    axisGutter: isMobile ? MOBILE_AXIS_GUTTER : undefined,
    scrollNav: !isMobile,
    visibleDuration: getDailyVisibleDuration(isMobile)
  })

  // ***
  // Basic chart set up
  // ***

  chart.id(parentElement.id).width(width).height(height)
  d3.select(parentElement).call(chart)
  // Mobile specific styles (see tideline.less)
  chart.mainSVG.classed('d3-daily-mobile', isMobile)

  const medicalData = tidelineData.medicalData

  const pumpSettings = medicalData?.pumpSettings
  const hasPumpSettings = pumpSettings?.length > 0
  const pumpSettingsPayload = hasPumpSettings ? pumpSettings[0].payload : undefined

  const isDblg2Patient = hasPumpSettings ? isDBLG2(pumpSettingsPayload.device.name) : false

  // ***
  // Setup Pools
  // ***

  // top x-axis pool
  /** @type {Pool} */
  const poolXAxis = new Pool(chart)
  chart.addPool(poolXAxis)
  poolXAxis.id('poolXAxis', chart.poolGroup)
    .heightRatio(0.65)
    .gutterWeight(0.0)

  // messages pool
  /** @type {Pool} */
  const poolMessages = new Pool(chart)
  chart.addPool(poolMessages)
  const poolMessagesId = 'poolMessages'
  poolMessages
    .id('poolMessages', chart.poolGroup)
    .dataTestId('messages-section', poolMessagesId)
    .heightRatio(0.5)
    .gutterWeight(0.0)

  // Events data pool
  /** @type {Pool} */
  const poolEvents = new Pool(chart)
  chart.addPool(poolEvents)
  const poolEventsId = 'poolEvents'
  poolEvents
    .id('poolEvents', chart.poolGroup)
    .dataTestId('events-section', poolEventsId)
    .heightRatio(isDblg2Patient ? 0.5 : 0.4)
    .gutterWeight(1.0)

  // blood glucose data pool
  /** @type {Pool} */
  const poolBG = new Pool(chart)
  chart.addPool(poolBG)
  const poolBGId = 'poolBG'
  poolBG
    .id('poolBG', chart.poolGroup)
    .dataTestId('bg-section', poolBGId)
    .heightRatio(2.15)
    .gutterWeight(1.0)

  // carbs and boluses data pool
  /** @type {Pool} */
  const poolBolus = new Pool(chart)
  chart.addPool(poolBolus)
  const poolBolusId = 'poolBolus'
  poolBolus
    .id('poolBolus', chart.poolGroup)
    .dataTestId('bolus-section', poolBolusId)
    .heightRatio(1.5)
    .gutterWeight(1.5)

  // basal data pool
  /** @type {Pool} */
  const poolBasal = new Pool(chart)
  chart.addPool(poolBasal)
  const poolBasalId = 'poolBasal'
  poolBasal
    .id('poolBasal', chart.poolGroup)
    .dataTestId('basal-section', poolBasalId)
    .heightRatio(1.0)
    .gutterWeight(1.0)


  let poolIob = null
  if (isDblg2Patient) {
    poolIob = new Pool(chart)
    chart.addPool(poolIob)
    const poolIobId = 'poolIob'
    poolIob
      .id(poolIobId, chart.poolGroup)
      .dataTestId('iob-section', poolIobId)
      .heightRatio(1.5)
      .gutterWeight(1.5)
  }

  chart.arrangePools()

  // Pool labels & legends, drawn once the pools are laid out
  const axisGutter = chart.axisGutter()
  const baseline = options.labelBaseline
  const labelOptions = { baseline, horizontalMargin: isMobile ? MOBILE_LABELS_MARGIN : 0 }
  plotEventsLabel(poolEvents, axisGutter, labelOptions)
  plotBgLabel(poolBG, axisGutter, { ...labelOptions, bgUnits: chart.options.bgUnits })
  plotBgLegend(poolBG, axisGutter, labelOptions)
  plotBolusLabel(poolBolus, axisGutter, labelOptions)
  // Not enough room on mobile devices for the bolus & carbs legends: a button opens them in a drawer
  if (!isMobile) {
    plotCarbsLegend(poolBolus, axisGutter, { ...labelOptions, baseline: baseline + 18 })
    plotBolusLegend(poolBolus, axisGutter, { ...labelOptions, shouldDisplayEatingShortly: isDblg2Patient })
  } else {
    plotBolusLegendButton(poolBolus, axisGutter, {
      ...labelOptions,
      onClick: () => options.onBolusLegendClick({ shouldDisplayEatingShortly: isDblg2Patient })
    })
  }
  plotBasalLabel(poolBasal, axisGutter, labelOptions)
  plotBasalLegend(poolBasal, axisGutter, labelOptions)
  if (poolIob) {
    plotIobLabel(poolIob, axisGutter, labelOptions)
  }

  // ***
  // Initialize chart with data
  // ***
  chart.data(tidelineData).setAxes().setNav().setScrollNav()

  // x-axis pools
  // add ticks to top x-axis pool
  poolXAxis.addPlotType({ type: 'fill' }, plotDailyXAxis(poolXAxis, { tidelineData, hourlyTicks: isMobile }))

  const targetDate = new Date(epochLocation)
  const currentParameters = pumpSettingsPayload?.parameters
  const parametersHistory = pumpSettingsPayload?.history?.parameters

  const hasParameters = Array.isArray(parametersHistory) && Array.isArray(currentParameters)
  let targetValue = hasParameters ? getTargetValueAtDate(currentParameters, parametersHistory, targetDate) : undefined

  // setup axis & main y scale
  poolBG.axisScaleFn(createYAxisBG)
  poolBG.guidelinesFn((axisScale) => getBgGuidelines(targetValue, chart, axisScale.extent))

  poolBG.addPlotType({ type: 'fill' }, plotPoolBackground(poolBG, { tidelineData, hourlyLines: isMobile }))

  poolBG.addGuidelinesPlotType(plotGuidelines(poolBG, { chipsInsideChart: isMobile }))

  poolEvents.addPlotType({ type: 'fill' }, plotPoolBackground(poolEvents, { tidelineData, hourlyLines: isMobile }))

  poolEvents.addPlotType({ type: 'zenMode' }, plotZenMode(poolEvents, {
    tidelineData,
    onElementHover: options.onZenModeHover,
    onElementOut: options.onTooltipOut
  }))

  poolEvents.addPlotType({ type: 'nightMode' }, plotNightMode(poolEvents, {
    tidelineData,
    onElementHover: options.onNightModeHover,
    onElementOut: options.onTooltipOut
  }))

  poolEvents.addPlotType({ type: 'physicalActivity' }, plotPhysicalActivity(poolEvents, {
    onElementHover: options.onPhysicalHover,
    onElementOut: options.onTooltipOut,
    tidelineData
  }))

  const eventSuperpositionItems = getSuperpositionEvents(tidelineData)
  const alarmEvents = getDataWithoutSuperpositionEvents(medicalData.alarmEvents, eventSuperpositionItems)
  const parameterChanges = getDataWithoutSuperpositionEvents(medicalData.deviceParametersChanges, eventSuperpositionItems)
  const reservoirChanges = getDataWithoutSuperpositionEvents(medicalData.reservoirChanges, eventSuperpositionItems)
  const warmUps = getDataWithoutSuperpositionEvents(medicalData.warmUps, eventSuperpositionItems)

  poolEvents.addPlotType({ type: 'deviceEvent' }, plotReservoirChange(poolEvents, {
    reservoirChanges,
    onElementHover: options.onReservoirHover,
    onElementOut: options.onTooltipOut
  }))

  poolEvents.addPlotType({ type: 'deviceEvent' }, plotDeviceParameterChange(poolEvents, {
    parameterChanges,
    onElementHover: options.onParameterHover,
    onElementOut: options.onTooltipOut
  }))

  poolEvents.addPlotType({ type: 'deviceEvent' }, plotWarmUp(poolEvents, {
    warmUps,
    onElementHover: options.onWarmUpHover,
    onElementOut: options.onTooltipOut
  }))

  poolEvents.addPlotType({ type: 'deviceEvent' }, plotAlarmEvent(poolEvents, {
    alarmEvents,
    onElementHover: options.onAlarmEventHover,
    onElementOut: options.onTooltipOut
  }))

  poolEvents.addPlotType({ type: 'deviceEvent' }, plotEventSuperposition(poolEvents, {
    onEventSuperpositionClick: options.onEventSuperpositionClick,
    eventSuperpositionItems
  }))

  // Add confidential mode to Events pool: Must be the last in the pool to mask stuff below
  poolEvents.addPlotType({ type: 'deviceEvent', name: 'confidential' }, plotConfidentialMode(poolEvents, {
    tidelineData,
    onElementHover: options.onConfidentialHover,
    onElementOut: options.onTooltipOut,
    hideLabel: true
  }))

  // add CBG data to BG pool
  poolBG.addPlotType({ type: 'cbg' }, plotCbg(poolBG, {
    tidelineData,
    bgUnits: chart.options.bgUnits,
    bgClasses: chart.options.bgClasses,
    onElementHover: options.onCBGHover,
    onTouch: options.onCBGTouch,
    onElementOut: options.onTooltipOut
  }))

  // add SMBG data to BG pool
  poolBG.addPlotType({ type: 'smbg' }, plotSmbg(poolBG, {
    bgUnits: chart.options.bgUnits,
    bgClasses: chart.options.bgClasses,
    onElementHover: options.onSMBGHover,
    onElementOut: options.onTooltipOut
  }))

  // Add confidential mode to BG pool: Must be the last in the pool to mask stuff below
  poolBG.addPlotType({ type: 'deviceEvent', name: 'confidential' }, plotConfidentialMode(poolBG, {
    tidelineData,
    onElementHover: options.onConfidentialHover,
    onElementOut: options.onTooltipOut
  }))

  // setup axis & main y scale
  poolBolus.axisScaleFn(createYAxisBolus)
  poolBolus.guidelinesFn((axisScale) => getBolusGuidelines(axisScale.maxBolusValue))
  // add background fill rectangles and guidelines to bolus pool
  poolBolus.addPlotType({ type: 'fill' }, plotPoolBackground(poolBolus, { tidelineData, hourlyLines: isMobile }))
  poolBolus.addGuidelinesPlotType(plotGuidelines(poolBolus, { chipsInsideChart: isMobile }))

  // quick bolus data to wizard pool
  poolBolus.addPlotType({ type: 'bolus' }, plotBolus(poolBolus, {
    onElementHover: options.onBolusHover,
    onElementOut: options.onTooltipOut
  }))

  // add wizard data to wizard pool
  poolBolus.addPlotType({ type: 'wizard' }, plotMeal(poolBolus, {
    onElementHover: options.onBolusHover,
    onElementOut: options.onTooltipOut
  }))

  poolBolus.addPlotType({ type: 'food' }, plotRescueCarbs(poolBolus, {
    tidelineData,
    onElementHover: options.onCarbHover,
    onElementOut: options.onTooltipOut
  }))

  poolBolus.addPlotType({ type: 'eatingShortly' }, plotEatingShortly(poolBolus, {
    tidelineData,
    timezoneAware: chart.options.timePrefs.timezoneAware,
    onElementHover: options.onEatingShortlyHover,
    onElementOut: options.onTooltipOut
  }))

  // Add confidential mode to Bolus pool: Must be the last in the pool to mask stuff below
  poolBolus.addPlotType({ type: 'deviceEvent', name: 'confidential' }, plotConfidentialMode(poolBolus, {
    tidelineData,
    onElementHover: options.onConfidentialHover,
    onElementOut: options.onTooltipOut
  }))

  // setup axis & main y scale
  poolBasal.axisScaleFn(createYAxisBasal)
  poolBasal.guidelinesFn((axisScale) => getBasalGuidelines(axisScale.extent))
  // add background fill rectangles and guidelines to basal pool
  poolBasal.addPlotType({ type: 'fill' }, plotPoolBackground(poolBasal, { tidelineData, hourlyLines: isMobile }))
  poolBasal.addGuidelinesPlotType(plotGuidelines(poolBasal, { chipsInsideChart: isMobile }))

  // add basal data to basal pool
  poolBasal.addPlotType({ type: 'basal' }, plotBasal(poolBasal, {
    tidelineData,
    defaultSource: tidelineData.opts.defaultSource,
    onElementHover: options.onBasalHover,
    onElementOut: options.onTooltipOut
  }))

  // Add confidential mode to Basal pool: Must be the last in the pool to mask stuff below
  poolBasal.addPlotType({ type: 'deviceEvent', name: 'confidential' }, plotConfidentialMode(poolBasal, {
    tidelineData,
    onElementHover: options.onConfidentialHover,
    onElementOut: options.onTooltipOut
  }))

  if (isDblg2Patient) {
    // IOB pool
    // setup axis & main y scale
    poolIob?.axisScaleFn(createYAxisIob)
    poolIob?.guidelinesFn((axisScale) => getIobGuidelines(axisScale.maxIobValue))

    // add background fill rectangles and guidelines to IOB pool
    poolIob?.addPlotType({ type: 'fill' }, plotPoolBackground(poolIob, { tidelineData, hourlyLines: isMobile }))
    poolIob?.addGuidelinesPlotType(plotGuidelines(poolIob, { chipsInsideChart: isMobile }))

    // add IOB curve to IOB pool
    poolIob?.addPlotType({ type: 'iob' }, plotIob(poolIob, {
      tidelineData,
      onElementHover: options.onIobHover,
      onElementOut: options.onTooltipOut
    }))

    // Add confidential mode to IOB pool: Must be the last in the pool to mask stuff below
    poolIob?.addPlotType({ type: 'deviceEvent', name: 'confidential' }, plotConfidentialMode(poolIob, {
      tidelineData,
      onElementHover: options.onConfidentialHover,
      onElementOut: options.onTooltipOut
    }))
  }

  // messages pool
  // add background fill rectangles to messages pool
  // clicking the background at a given date starts the note creation flow at that date
  poolMessages.addPlotType({ type: 'fill' }, plotPoolBackground(poolMessages, {
    tidelineData,
    hourlyLines: isMobile,
    onBackgroundClick: (date) => emitter.emit('createNote', moment.utc(date))
  }))

  // add note images to messages pool
  poolMessages.addPlotType({ type: 'message' }, plotNote(poolMessages, {
    tidelineData,
    onElementHover: options.onNoteHover,
    onElementOut: options.onTooltipOut,
    onNoteClick: ({ data }) => emitter.emit('viewNote', data.id)
  }))

  // add the "New note" button to the chart's labels layer, not on mobile devices
  if (!isMobile) {
    plotNewNoteButton(d3.select(parentElement).select('#tidelineLabels'), {
      isDblg2Patient,
      onNewNoteHover: options.onNewNoteHover,
      onElementOut: options.onTooltipOut,
      onNewNoteClick: () => emitter.emit('createNote', null)
    })
  }

  // add timechange images to messages pool
  poolMessages.addPlotType({ type: 'deviceEvent' }, plotTimeZoneChange(poolMessages, {
    tidelineData,
    onElementHover: options.onTimeChangeHover,
    onElementOut: options.onTooltipOut
  }))

  emitter.on('navigated', (newEpoch) => {
    const newTargetValue = hasParameters ? getTargetValueAtDate(currentParameters, parametersHistory, new Date(newEpoch)) : undefined

    if (newTargetValue !== targetValue) {
      targetValue = newTargetValue

      poolBG.refreshGuidelines()
    }
  })

  return chart
}

export default chartDailyFactory
