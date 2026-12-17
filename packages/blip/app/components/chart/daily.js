/*
 * == BSD2 LICENSE ==
 * Copyright (c) 2014, Tidepool Project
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
import Box from '@mui/material/Box'
import bows from 'bows'
import {
  AlarmEventDrawer,
  AlarmEventTooltip,
  BasalDrawer,
  BasalTooltip,
  BloodGlucoseTooltip,
  CbgTouchTooltip,
  BolusDrawer,
  BolusLegendDrawer,
  BolusTooltip,
  ChartFooter,
  ConfidentialTooltip,
  EatingShortlyDrawer,
  EatingShortlyTooltip,
  EventsSuperpositionDrawer,
  EventsSuperpositionPopover,
  IobDrawer,
  IobTooltip,
  NewNoteTooltip,
  NightModeDrawer,
  NightModeTooltip,
  NoteTooltip,
  ParameterDrawer,
  ParameterTooltip,
  PhysicalActivityDrawer,
  PhysicalTooltip,
  RescueCarbsDrawer,
  RescueCarbsTooltip,
  ReservoirChangeDrawer,
  ReservoirTooltip,
  SmbgDrawer,
  TimeChangeDrawer,
  TimeChangeTooltip,
  WarmUpDrawer,
  WarmUpTooltip,
  ZenModeDrawer,
  ZenModeTooltip
} from 'dumb'
import i18next from 'i18next'
import _ from 'lodash'
import { TimeService } from 'medical-domain'
import moment from 'moment-timezone'
import PropTypes from 'prop-types'
import React from 'react'
import ReactResizeDetector from 'react-resize-detector'
import { chartDailyFactory, getDailyVisibleDuration } from 'tideline'
import { DailyDatePicker } from 'yourloops/components/date-pickers/daily-date-picker'
import SpinningLoader from 'yourloops/components/loaders/spinning-loader'
import { ShowParametersAt } from 'yourloops/components/show-parameters/show-parameters-at'
import { PatientStatistics } from 'yourloops/components/statistics/patient-statistics'
import AnalyticsApi, { ElementType } from 'yourloops/lib/analytics/analytics.api'
import metrics from 'yourloops/lib/metrics'

/**
 * @typedef { import('medical-domain').MedicalDataService } MedicalDataService
 * @typedef { import('../../index').DatePicker } DatePicker
 */

class DailyChart extends React.Component {
  static propTypes = {
    loading: PropTypes.bool.isRequired,
    bgClasses: PropTypes.object.isRequired,
    bgUnits: PropTypes.string.isRequired,
    epochLocation: PropTypes.number.isRequired,
    msRange: PropTypes.number.isRequired,
    patient: PropTypes.object,
    refToAttachResize: PropTypes.object.isRequired,
    tidelineData: PropTypes.object.isRequired,
    timePrefs: PropTypes.object.isRequired,
    // Note handlers
    onCreateMessage: PropTypes.func.isRequired,
    onShowNoteThread: PropTypes.func.isRequired,
    // other handlers
    onDatetimeLocationChange: PropTypes.func.isRequired,
    onTransition: PropTypes.func.isRequired,
    onBasalHover: PropTypes.func.isRequired,
    onBolusHover: PropTypes.func.isRequired,
    onSMBGHover: PropTypes.func.isRequired,
    onCBGHover: PropTypes.func.isRequired,
    onCBGTouch: PropTypes.func,
    onCarbHover: PropTypes.func.isRequired,
    onIobHover: PropTypes.func.isRequired,
    onReservoirHover: PropTypes.func.isRequired,
    onPhysicalHover: PropTypes.func.isRequired,
    onParameterHover: PropTypes.func.isRequired,
    onWarmUpHover: PropTypes.func.isRequired,
    onAlarmEventHover: PropTypes.func.isRequired,
    onNewNoteHover: PropTypes.func.isRequired,
    onNightModeHover: PropTypes.func.isRequired,
    onNoteHover: PropTypes.func.isRequired,
    onZenModeHover: PropTypes.func.isRequired,
    onConfidentialHover: PropTypes.func.isRequired,
    onTooltipOut: PropTypes.func.isRequired,
    onEventSuperpositionClick: PropTypes.func.isRequired,
    onBolusLegendClick: PropTypes.func.isRequired,
    onChartMounted: PropTypes.func.isRequired,
    trackMetric: PropTypes.func.isRequired,
    isMobile: PropTypes.bool
  }

  constructor(props) {
    super(props)

    this.chartOpts = [
      'bgClasses',
      'bgUnits',
      'timePrefs',
      'onBasalHover',
      'onBolusHover',
      'onSMBGHover',
      'onCBGHover',
      'onCBGTouch',
      'onCarbHover',
      'onEatingShortlyHover',
      'onReservoirHover',
      'onPhysicalHover',
      'onParameterHover',
      'onConfidentialHover',
      'onIobHover',
      'onWarmUpHover',
      'onAlarmEventHover',
      'onNewNoteHover',
      'onNightModeHover',
      'onNoteHover',
      'onTimeChangeHover',
      'onZenModeHover',
      'onTooltipOut',
      'onEventSuperpositionClick',
      'onBolusLegendClick',
      'trackMetric',
      'isMobile'
    ]

    this.log = bows('DailyChart')
    this.state = {
      /** @type {function | null} */
      chart: null,
      /** A re-creation was requested while the chart could not be re-created (see `canRecreateChart`): it is done later */
      isRecreatePending: false
    }
    /** @type {React.RefObject} */
    this.refNode = React.createRef()
    this.viewHasBeenInitialized = false // This boolean is only here because react-resize-detector has to be mocked in ITs... :(
    this.unmountingInProgress = false
  }

  componentDidUpdate(prevProps) {
    // Prevent the scroll drag while loading
    const { loading, isMobile } = this.props
    const { chart, isRecreatePending } = this.state
    if (!this.viewHasBeenInitialized || isMobile !== prevProps.isMobile) {
      // Mobile condition: The displayed duration depends on the device so the chart must be re-created
      this.handleWindowResize()
    }
    if (chart) {
      chart.loadingInProgress = loading
      if (isRecreatePending && this.canRecreateChart()) {
        this.setState({ isRecreatePending: false })
        this.reCreateChart()
      }
    }
  }

  componentWillUnmount() {
    this.unmountChart()
  }

  mountChart() {
    if (this.state.chart === null && !this.unmountingInProgress) {
      const { tidelineData, epochLocation } = this.props
      this.log.debug('Mounting...')
      const chart = chartDailyFactory(this.refNode.current, tidelineData, epochLocation, _.pick(this.props, this.chartOpts))
      this.setState({ chart }, () => {
        this.state.chart.setAtDate(epochLocation)
        this.bindEvents()
        this.props.onChartMounted()
      })
    }
  }

  unmountChart(recreate = false) {
    const { chart } = this.state
    if (chart !== null && !this.unmountingInProgress) {
      this.unmountingInProgress = true
      this.log('Unmounting...')
      this.unbindEvents()
      chart.destroy()
      this.setState({ chart: null }, () => {
        this.unmountingInProgress = false
        if (recreate) {
          this.mountChart()
        }
      })
    } else if (recreate) {
      this.mountChart()
    }
  }

  bindEvents() {
    const { chart } = this.state
    chart.emitter.on('createNote', this.props.onCreateMessage)
    chart.emitter.on('inTransition', this.props.onTransition)
    chart.emitter.on('viewNote', this.props.onShowNoteThread)
    chart.emitter.on('navigated', this.props.onDatetimeLocationChange)
  }

  unbindEvents() {
    const { chart } = this.state
    chart.emitter.off('createNote', this.props.onCreateMessage)
    chart.emitter.off('inTransition', this.props.onTransition)
    chart.emitter.off('viewNote', this.props.onShowNoteThread)
    chart.emitter.off('navigated', this.props.onDatetimeLocationChange)
  }

  render() {
    return (
      <React.Fragment>
        <ReactResizeDetector
          targetRef={this.props.refToAttachResize}
          onResize={this.handleWindowResize}
          handleWidth
          handleHeight
        />
        <div
          id="tidelineContainer"
          data-testid="tidelineContainer"
          className="patient-data-chart"
          ref={this.refNode}
        />
      </React.Fragment>
    )
  }

  /** The chart can't be re-created while the data is loading (this leads to a crash) or during a pan transition */
  canRecreateChart() {
    return !this.props.loading && this.state.chart?.isInTransition() !== true
  }

  handleWindowResize = () => {
    if (this.canRecreateChart()) {
      this.viewHasBeenInitialized = true
      if (this.state.isRecreatePending) {
        this.setState({ isRecreatePending: false })
      }
      this.reCreateChart()
    } else {
      this.log.info('Delaying chart re-creation: loading or transition in progress')
      if (!this.state.isRecreatePending) {
        this.setState({ isRecreatePending: true })
      }
    }
  }

  reCreateChart() {
    const { chart } = this.state
    this.log.info(chart === null ? 'Creating chart...' : 'Recreating chart...')
    this.unmountChart(true)
  }

  rerenderChartData() {
    const { chart } = this.state
    if (chart !== null) {
      this.log.info('Rerendering chart data...')
      chart.renderPoolsData(true)
    }
  }

  goToDate(/** @type {Date} */ date) {
    this.state.chart.panToDate(date)
  }

  goToMostRecent() {
    this.state.chart.setToMostRecent()
  }

  panBack() {
    this.state.chart.panBack()
  }

  panForward() {
    this.state.chart.panForward()
  }

  createMessage(message) {
    return this.state.chart.createMessage(message)
  }

  editMessage(message) {
    return this.state.chart.editMessage(message)
  }
}

/**
 * @typedef {{tidelineData: MedicalDataService; epochLocation: number; bgPrefs: any; msRange: number; loading: boolean; datePicker?: DatePicker}} DailyProps
 */

/** @augments React.Component<DailyProps> */
class Daily extends React.Component {
  static propTypes = {
    patient: PropTypes.object.isRequired,
    device: PropTypes.object,
    bgPrefs: PropTypes.object.isRequired,
    timePrefs: PropTypes.object.isRequired,
    epochLocation: PropTypes.number.isRequired,
    msRange: PropTypes.number.isRequired,
    tidelineData: PropTypes.object.isRequired,
    loading: PropTypes.bool.isRequired,
    // refresh handler
    onClickRefresh: PropTypes.func.isRequired,
    // message handlers
    onCreateMessage: PropTypes.func.isRequired,
    onShowNoteThread: PropTypes.func.isRequired,
    // navigation handlers
    onDatetimeLocationChange: PropTypes.func.isRequired,
    isMobile: PropTypes.bool
  }

  constructor(props) {
    super(props)

    /** @type {React.RefObject<DailyChart>} */
    this.refToAttachResize = React.createRef()
    this.chartRef = React.createRef()
    this.log = bows('DailyView')
    this.state = {
      atMostRecent: this.isAtMostRecent(),
      inTransition: false,
      title: this.getTitle(props.epochLocation),
      tooltip: null,
      drawer: null,
      /** Separate from `tooltip`: the mouseout emulated by touch browsers must not close it */
      cbgTouchTooltip: null,
      chartMounted: false
    }

    /** @type {{tidelineData: MedicalDataService}} */
    const { tidelineData } = props
    const { startDate, endDate } = tidelineData.getLocaleTimeEndpoints()
    /** @type {Date} */
    this.startDate = Date.parse(startDate)
    /** @type {Date} */
    this.endDate = Date.parse(endDate)
    this.onChartMounted = this.onChartMounted.bind(this)
  }

  componentDidUpdate(prevProps) {
    const { epochLocation, loading, isMobile } = this.props
    const { epochLocation: prevEpochLocation } = prevProps
    const { title } = this.state

    if (isMobile !== prevProps.isMobile) {
      this.setState({ atMostRecent: this.isAtMostRecent(), drawer: null })
    }
    if (loading && !prevProps.loading) {
      this.setState({ title: i18next.t('Loading...') })
    } else if (epochLocation !== prevEpochLocation || (!loading && prevProps.loading)) {
      const nowTitle = this.getTitle(epochLocation)
      if (title !== nowTitle) {
        this.setState({ title: nowTitle, atMostRecent: this.isAtMostRecent() })
      }
    }
  }

  onChartMounted() {
    // The position of an open CBG tooltip is outdated when the chart is re-created (e.g. after a resize)
    this.setState({ chartMounted: true, cbgTouchTooltip: null })
  }

  render() {
    const { tidelineData, epochLocation, msRange, loading, timePrefs, isMobile } = this.props
    const { inTransition, atMostRecent, tooltip, drawer, cbgTouchTooltip, title } = this.state
    const trackMetric = metrics.send
    const endpoints = this.getEndpoints()
    const dateFilter = {
      start: Date.parse(endpoints[0]).valueOf(),
      end: Date.parse(endpoints[1]).valueOf()
    }
    const onSelectedDateChange = loading || inTransition ? _.noop : (/** @type {string|undefined} */ date) => {
      if (typeof date === 'string' && this.chartRef.current !== null) {
        const timezone = tidelineData.getTimezoneAt(Date.parse(date).valueOf())
        // The mobile view (4 hours) is centered on 9AM, the desktop one (24 hours) on noon
        const mDate = isMobile
          ? moment.tz(date, timezone).hours(9)
          : moment.tz(date, timezone).add(TimeService.MS_IN_DAY / 2, 'milliseconds')
        this.log.debug('DatePicker', date, timezone, mDate.toISOString())
        // Don't go further than the most recent displayed range
        const visibleDuration = getDailyVisibleDuration(isMobile)
        const mostRecentCenter = tidelineData.getMostRecentVisibleEnd(visibleDuration) - visibleDuration / 2
        this.chartRef.current.goToDate(new Date(Math.min(mDate.valueOf(), mostRecentCenter)))
      }
    }

    return (
      <div id="tidelineMain" className="daily">
        <Box
          data-testid="daily-view-content"
          className="container-box-outer patient-data-content-outer"
          sx={{
            display: 'flex',
            flexDirection: 'column'
          }}>
          {this.state.chartMounted &&
            <Box
              data-testid="daily-header"
              sx={{
                display: 'flex',
                justifyContent: isMobile ? 'center' : 'space-between',
                alignItems: 'center'
              }}
            >
              <Box sx={{
                display: 'flex',
                alignItems: 'center'
              }}>
                <DailyDatePicker
                  atMostRecent={atMostRecent}
                  displayedDate={title}
                  date={epochLocation}
                  endDate={this.endDate}
                  inTransition={inTransition}
                  loading={loading}
                  onBackButtonClick={this.handlePanBack}
                  onMostRecentButtonClick={this.handleClickMostRecent}
                  onNextButtonClick={this.handlePanForward}
                  onSelectedDateChange={onSelectedDateChange}
                  startDate={this.startDate}
                />
              </Box>
              {tidelineData.basicsData?.data?.pumpSettings?.data?.[0]?.payload?.parameters?.length > 0 && !isMobile &&
                <ShowParametersAt
                  date={epochLocation}
                  parameters={tidelineData.basicsData.data.pumpSettings.data[0].payload.parameters}
                  history={tidelineData.basicsData.data.pumpSettings.data[0].payload.history?.parameters ?? []}
                />
              }
            </Box>
          }
          <Box className="chart-with-stats-wrapper" ref={this.refToAttachResize}>
            <div
              className={`container-box-inner patient-data-content-inner light-rounded-border${isMobile ? ' patient-data-content-inner-mobile' : ''}`}>
              <div className="patient-data-content-daily">
                {loading && <SpinningLoader className="centered-spinning-loader" />}
                <DailyChart
                  refToAttachResize={this.refToAttachResize}
                  loading={loading}
                  bgClasses={this.props.bgPrefs.bgClasses}
                  bgUnits={this.props.bgPrefs.bgUnits}
                  epochLocation={epochLocation}
                  msRange={msRange}
                  tidelineData={tidelineData}
                  timePrefs={timePrefs}
                  // Note handlers
                  onCreateMessage={this.props.onCreateMessage}
                  onShowNoteThread={this.props.onShowNoteThread}
                  // other handlers
                  onDatetimeLocationChange={this.handleDatetimeLocationChange}
                  onTransition={this.handleInTransition}
                  onBolusHover={this.handleBolusHover}
                  onSMBGHover={this.handleSMBGHover}
                  onBasalHover={this.handleBasalHover}
                  onCBGHover={this.handleCBGHover}
                  // With a mouse, the CBG tooltip is opened by handleCBGHover
                  onCBGTouch={this.shouldOpenDrawer() ? this.handleCBGTouch : undefined}
                  onCarbHover={this.handleCarbHover}
                  onEatingShortlyHover={this.handleEatingShortlyHover}
                  onReservoirHover={this.handleReservoirHover}
                  onPhysicalHover={this.handlePhysicalHover}
                  onParameterHover={this.handleParameterHover}
                  onWarmUpHover={this.handleWarmUpHover}
                  onAlarmEventHover={this.handleAlarmEventHover}
                  onConfidentialHover={this.handleConfidentialHover}
                  onIobHover={this.handleIobHover}
                  onNewNoteHover={this.handleNewNoteHover}
                  onNightModeHover={this.handleNightModeHover}
                  onNoteHover={this.handleNoteHover}
                  onTimeChangeHover={this.handleTimeChangeHover}
                  onZenModeHover={this.handleZenModeHover}
                  onTooltipOut={this.handleTooltipOut}
                  onEventSuperpositionClick={this.handleEventSuperpositionClick}
                  onBolusLegendClick={this.handleBolusLegendClick}
                  onChartMounted={this.onChartMounted}
                  trackMetric={trackMetric}
                  isMobile={this.props.isMobile}
                  ref={this.chartRef}
                />
              </div>
              {!isMobile &&
                <Box marginBlock={2}>
                  <ChartFooter onClickRefresh={this.props.onClickRefresh} />
                </Box>
              }
            </div>
            <div className="container-box-inner patient-data-sidebar">
              <div className="patient-data-sidebar-inner">
                <PatientStatistics
                  medicalData={tidelineData.medicalData}
                  bgPrefs={this.props.bgPrefs}
                  dateFilter={dateFilter}
                  diabeticProfile={this.props.patient?.diabeticProfile?.type}
                />
              </div>
            </div>
          </Box>
        </Box>
        {tooltip}
        {cbgTouchTooltip}
        {drawer}
      </div>
    )
  }

  /**
   * @param {number} epoch ms since epoch
   * @returns true if we are at the most recent date
   * @private
   */
  isAtMostRecent(epoch = -1) {
    const { tidelineData, epochLocation, isMobile } = this.props
    if (epoch < 0) {
      epoch = epochLocation
    }
    // Takes the most recent displayable end, substract half of the displayed duration, because "epoch" is the center
    // of the displayed duration, substract 1ms to be sure ">" work.
    const visibleDuration = getDailyVisibleDuration(isMobile)
    const endDate = tidelineData.getMostRecentVisibleEnd(visibleDuration) - 1 - visibleDuration / 2
    return epoch > endDate
  }

  getEndpoints() {
    const { epochLocation, msRange } = this.props
    const start = moment.utc(epochLocation - msRange / 2).toISOString()
    const end = moment.utc(epochLocation + msRange / 2).toISOString()
    return [start, end]
  }

  /**
   * @param {number} datetime A date to display
   * @returns {string}
   */
  getTitle(datetime) {
    /** @type {{tidelineData: MedicalDataService}} */
    const { tidelineData } = this.props
    return moment.tz(datetime, tidelineData.getTimezoneAt(datetime)).format(i18next.t('ddd, MMM D, YYYY'))
  }

  handlePanBack = (e) => {
    const { loading } = this.props
    if (e) {
      e.preventDefault()
    }
    if (!loading && this.chartRef.current !== null) {
      this.chartRef.current.panBack()
      AnalyticsApi.trackClick('daily-pan-back', ElementType.Button)
    }
  }

  handlePanForward = (e) => {
    const { loading } = this.props
    if (e) {
      e.preventDefault()
    }
    if (!loading && this.chartRef.current !== null) {
      this.chartRef.current.panForward()
      AnalyticsApi.trackClick('daily-pan-forward', ElementType.Button)
    }
  }

  handleClickMostRecent = (e) => {
    const { loading } = this.props
    if (e) {
      e.preventDefault()
    }
    if (!loading && this.chartRef.current !== null) {
      this.chartRef.current.goToMostRecent()
      AnalyticsApi.trackClick('daily-most-recent', ElementType.Button)
    }
  }

  /**
   * @param {number} epoch Date displayed -> center of the daily view. In ms since epoch.
   */
  handleDatetimeLocationChange = (epoch) => {
    const { loading } = this.props
    if (!loading) {
      this.setState({ title: this.getTitle(epoch), atMostRecent: this.isAtMostRecent(epoch) })
      this.props.onDatetimeLocationChange(epoch, TimeService.MS_IN_DAY).then((dataLoaded) => {
        if (dataLoaded && this.chartRef.current !== null) {
          // New data available, re-render the chart so they can be displayed
          // to the user
          this.chartRef.current.rerenderChartData()
        }
      }).catch((reason) => {
        this.log.error('handleDatetimeLocationChange', reason)
      })
    }
  }

  handleInTransition = inTransition => {
    this.setState({ inTransition })
  }

  updateDatumHoverForTooltip(datum) {
    /** @type {{ epochLocation: number, bgPrefs: {}, tidelineData: MedicalDataService }} */
    const { epochLocation, bgPrefs } = this.props
    const rect = datum.rect
    // range here is -12 to 12
    const datumEpoch = datum.data.eventsCount ? datum.data.events[0].epoch : datum.data.epoch
    const hoursOffset = (datumEpoch - epochLocation) / TimeService.MS_IN_HOUR
    datum.top = rect.top + rect.height / 2
    if (hoursOffset > 5) {
      datum.side = 'left'
      datum.left = rect.left
    } else {
      datum.side = 'right'
      datum.left = rect.left + rect.width
    }
    datum.bgPrefs = bgPrefs
    datum.timePrefs = { timezoneAware: true, timezoneName: datum.timezone }
    return datum
  }

  handleTooltipOut = () => {
    // Cancel any pending hover analytics for quick mouse movements
    const hoverTypes = [
      'daily-basal', 'daily-bolus', 'daily-smbg', 'daily-cbg',
      'daily-carb', 'daily-eating-shortly', 'daily-iob', 'daily-reservoir-change',
      'daily-physical-activity', 'daily-parameter', 'daily-warmup', 'daily-alarm-event',
      'daily-night-mode', 'daily-note', 'daily-time-change', 'daily-zen-mode', 'daily-confidential'
    ]
    hoverTypes.forEach(type => AnalyticsApi.cancelHover(type))

    this.setState({ tooltip: null })
  }

  // The hover handlers also fire on mouseover: keep tooltips when a mouse is available (e.g. narrow desktop window)
  shouldOpenDrawer = () => {
    return this.props.isMobile && window.matchMedia('(hover: none)').matches
  }

  handleDrawerClose = () => {
    this.setState({ drawer: null })
  }

  openDrawer = (metricName, DrawerComponent, datum, props) => {
    AnalyticsApi.trackClick(metricName, ElementType.Button)
    const drawer = (
      <DrawerComponent
        {...props}
        datum={datum.data}
        timePrefs={{ timezoneAware: true, timezoneName: datum.timezone }}
        onClose={this.handleDrawerClose}
      />)
    this.setState({ drawer })
  }

  openTooltip = (metricName, TooltipComponent, datum, props) => {
    AnalyticsApi.trackHover(metricName)
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <TooltipComponent
        {...props}
        datum={datum.data}
        position={{ top: datum.top, left: datum.left }}
        side={datum.side}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  // On touch screens, mouseover is emulated by the browser at the last touch position, and can be fired without a tap
  // (e.g. when the content under that position changes after a pan or when closing a drawer): only a click opens a drawer
  // Returns whether a tooltip or a drawer was opened
  openTooltipOrDrawer = (metricName, TooltipComponent, DrawerComponent, datum, props) => {
    const isClick = datum.eventType === 'click'
    if (this.shouldOpenDrawer()) {
      if (isClick) {
        this.openDrawer(metricName, DrawerComponent, datum, props)
      }
      return isClick
    }
    if (!isClick) {
      this.openTooltip(metricName, TooltipComponent, datum, props)
    }
    return !isClick
  }

  handleBasalHover = (datum) => {
    return this.openTooltipOrDrawer('daily-basal', BasalTooltip, BasalDrawer, datum, { bgPrefs: this.props.bgPrefs })
  }

  handleBolusHover = (datum) => {
    return this.openTooltipOrDrawer('daily-bolus', BolusTooltip, BolusDrawer, datum, { bgPrefs: this.props.bgPrefs })
  }

  handleSMBGHover = (datum) => {
    return this.openTooltipOrDrawer('daily-smbg', BloodGlucoseTooltip, SmbgDrawer, datum, { isSmbg: true, bgPrefs: this.props.bgPrefs })
  }

  // Returns whether a tooltip was opened
  handleCBGHover = (datum) => {
    // On touch screens, the CBG tooltip is opened by handleCBGTouch
    if (this.shouldOpenDrawer()) {
      return false
    }
    this.openTooltip('daily-cbg', BloodGlucoseTooltip, datum, { bgPrefs: this.props.bgPrefs })
    return true
  }

  handleCBGTouch = (cbg, pointRect, poolRect) => {
    const cbgTouchTooltip = (
      <CbgTouchTooltip
        datum={cbg}
        bgPrefs={this.props.bgPrefs}
        timePrefs={{ timezoneAware: true, timezoneName: cbg.timezone }}
        pointRect={pointRect}
        poolRect={poolRect}
        onClose={this.handleCBGTouchTooltipClose}
      />)
    this.setState({ cbgTouchTooltip })
  }

  handleCBGTouchTooltipClose = () => {
    this.setState({ cbgTouchTooltip: null })
  }

  handleCarbHover = (datum) => {
    this.openTooltipOrDrawer('daily-carb', RescueCarbsTooltip, RescueCarbsDrawer, datum, {})
  }

  handleEatingShortlyHover = (datum) => {
    this.openTooltipOrDrawer('daily-eating-shortly', EatingShortlyTooltip, EatingShortlyDrawer, datum, {})
  }

  handleIobHover = (datum) => {
    return this.openTooltipOrDrawer('daily-iob', IobTooltip, IobDrawer, datum, {})
  }

  handleReservoirHover = (datum) => {
    this.openTooltipOrDrawer('daily-reservoir-change', ReservoirTooltip, ReservoirChangeDrawer, datum, {})
  }

  handlePhysicalHover = (datum) => {
    this.openTooltipOrDrawer('daily-physical-activity', PhysicalTooltip, PhysicalActivityDrawer, datum, { bgPrefs: this.props.bgPrefs })
  }

  handleParameterHover = (datum) => {
    this.openTooltipOrDrawer('daily-parameter', ParameterTooltip, ParameterDrawer, datum, {})
  }

  handleWarmUpHover = (datum) => {
    this.openTooltipOrDrawer('daily-warmup', WarmUpTooltip, WarmUpDrawer, datum, {})
  }

  handleAlarmEventHover = (datum) => {
    this.openTooltipOrDrawer('daily-alarm-event', AlarmEventTooltip, AlarmEventDrawer, datum, { bgPrefs: this.props.bgPrefs, device: this.props.device })
  }

  handleNightModeHover = (datum) => {
    this.openTooltipOrDrawer('daily-night-mode', NightModeTooltip, NightModeDrawer, datum, {})
  }

  handleNoteHover = (datum) => {
    // On touch screens, a tap opens the note modal: no tooltip behind it
    if (this.shouldOpenDrawer()) {
      return
    }
    this.openTooltip('daily-note', NoteTooltip, datum, {})
  }

  handleNewNoteHover = (datum) => {
    AnalyticsApi.trackHover('daily-new-note')
    const tooltip = (
      <NewNoteTooltip
        anchorElement={datum.element}
      />
    )
    this.setState({ tooltip })
  }

  handleTimeChangeHover = (datum) => {
    return this.openTooltipOrDrawer('daily-time-change', TimeChangeTooltip, TimeChangeDrawer, datum, {})
  }

  handleZenModeHover = (datum) => {
    this.openTooltipOrDrawer('daily-zen-mode', ZenModeTooltip, ZenModeDrawer, datum, {})
  }

  handleConfidentialHover = (datum) => {
    // On touch screens, tapping a confidential mode zone does nothing
    if (this.shouldOpenDrawer()) {
      return
    }
    AnalyticsApi.trackHover('daily-confidential')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <ConfidentialTooltip
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
      />)
    this.setState({ tooltip })
  }

  handleBolusLegendClick = ({ shouldDisplayEatingShortly }) => {
    AnalyticsApi.trackClick('daily-bolus-legend', ElementType.Button)
    const drawer = (
      <BolusLegendDrawer
        shouldDisplayEatingShortly={shouldDisplayEatingShortly}
        onClose={this.handleDrawerClose}
      />)
    this.setState({ drawer })
  }

  handleEventSuperpositionClick = (datum) => {
    const metricName = 'daily-event-superposition'
    if (this.props.isMobile) {
      this.openDrawer(metricName, EventsSuperpositionDrawer, datum, { superpositionEvent: datum.data, bgPrefs: this.props.bgPrefs, device: this.props.device })
      return
    }
    AnalyticsApi.trackClick(metricName, ElementType.Button)
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <EventsSuperpositionPopover
        superpositionEvent={datum.data}
        htmlElement={datum.htmlEvent.currentTarget}
        timePrefs={datum.timePrefs}
        bgPrefs={datum.bgPrefs}
        device={this.props.device}
        onClose={this.handleTooltipOut}
      />)
    this.setState({ tooltip })
  }

  // Messages:

  /**
   * Update the daily view by adding the new message
   * @param {object} message A processed message
   * @return {Promise<boolean>} true if the message was added
   */
  createMessage = (message) => {
    return this.chartRef.current.createMessage(message)
  }

  /**
   * Update the daily view message
   * @param {object} message A processed message
   * @return {boolean} true if the message was correctly updated
   */
  editMessage = (message) => {
    return this.chartRef.current.editMessage(message)
  }
}

export { DailyChart }
export default Daily
