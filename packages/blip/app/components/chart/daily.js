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
  BasalTooltip,
  BloodGlucoseTooltip,
  BolusTooltip,
  ChartFooter,
  ConfidentialTooltip,
  EatingShortlyTooltip,
  EventsSuperpositionDrawer,
  EventsSuperpositionPopover,
  IobTooltip,
  NewNoteTooltip,
  NightModeDrawer,
  NightModeTooltip,
  NoteTooltip,
  ParameterDrawer,
  ParameterTooltip,
  PhysicalActivityDrawer,
  PhysicalTooltip,
  RescueCarbsTooltip,
  ReservoirChangeDrawer,
  ReservoirTooltip,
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
    this.setState({ chartMounted: true })
  }

  render() {
    const { tidelineData, epochLocation, msRange, loading, timePrefs, isMobile } = this.props
    const { inTransition, atMostRecent, tooltip, drawer, title } = this.state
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

  handleDrawerClose = () => {
    this.setState({ drawer: null })
  }

  handleBasalHover = (datum) => {
    AnalyticsApi.trackHover('daily-basal')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <BasalTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        bgPrefs={datum.bgPrefs}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleBolusHover = (datum) => {
    AnalyticsApi.trackHover('daily-bolus')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <BolusTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        bgPrefs={datum.bgPrefs}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleSMBGHover = (datum) => {
    AnalyticsApi.trackHover('daily-smbg')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <BloodGlucoseTooltip
        isSmbg={true}
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        bgPrefs={datum.bgPrefs}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleCBGHover = (datum) => {
    AnalyticsApi.trackHover('daily-cbg')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <BloodGlucoseTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        bgPrefs={datum.bgPrefs}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleCarbHover = (datum) => {
    AnalyticsApi.trackHover('daily-carb')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <RescueCarbsTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleEatingShortlyHover = (datum) => {
    AnalyticsApi.trackHover('daily-eating-shortly')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <EatingShortlyTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleIobHover = (datum) => {
    AnalyticsApi.trackHover('daily-iob')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <IobTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleReservoirHover = (datum) => {
    if (this.props.isMobile) {
      AnalyticsApi.trackClick('daily-reservoir-change', ElementType.Button)
      const drawer = (
        <ReservoirChangeDrawer
          datum={datum.data}
          timePrefs={{ timezoneAware: true, timezoneName: datum.timezone }}
          onClose={this.handleDrawerClose}
        />)
      this.setState({ drawer })
      return
    }
    AnalyticsApi.trackHover('daily-reservoir-change')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <ReservoirTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handlePhysicalHover = (datum) => {
    if (this.props.isMobile) {
      AnalyticsApi.trackClick('daily-physical-activity', ElementType.Button)
      const drawer = (
        <PhysicalActivityDrawer
          datum={datum.data}
          timePrefs={{ timezoneAware: true, timezoneName: datum.timezone }}
          onClose={this.handleDrawerClose}
        />)
      this.setState({ drawer })
      return
    }
    AnalyticsApi.trackHover('daily-physical-activity')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <PhysicalTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        bgPrefs={datum.bgPrefs}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleParameterHover = (datum) => {
    if (this.props.isMobile) {
      AnalyticsApi.trackClick('daily-parameter', ElementType.Button)
      const drawer = (
        <ParameterDrawer
          datum={datum.data}
          timePrefs={{ timezoneAware: true, timezoneName: datum.timezone }}
          onClose={this.handleDrawerClose}
        />)
      this.setState({ drawer })
      return
    }
    AnalyticsApi.trackHover('daily-parameter')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <ParameterTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleWarmUpHover = (datum) => {
    if (this.props.isMobile) {
      AnalyticsApi.trackClick('daily-warmup', ElementType.Button)
      const drawer = (
        <WarmUpDrawer
          datum={datum.data}
          timePrefs={{ timezoneAware: true, timezoneName: datum.timezone }}
          onClose={this.handleDrawerClose}
        />)
      this.setState({ drawer })
      return
    }
    AnalyticsApi.trackHover('daily-warmup')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <WarmUpTooltip
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        timePrefs={datum.timePrefs}
        datum={datum.data} />)
    this.setState({ tooltip })
  }

  handleAlarmEventHover = (datum) => {
    if (this.props.isMobile) {
      AnalyticsApi.trackClick('daily-alarm-event', ElementType.Button)
      const drawer = (
        <AlarmEventDrawer
          datum={datum.data}
          bgPrefs={this.props.bgPrefs}
          device={this.props.device}
          timePrefs={{ timezoneAware: true, timezoneName: datum.timezone }}
          onClose={this.handleDrawerClose}
        />)
      this.setState({ drawer })
      return
    }
    AnalyticsApi.trackHover('daily-alarm-event')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <AlarmEventTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        bgPrefs={datum.bgPrefs}
        timePrefs={datum.timePrefs}
        device={this.props.device}
      />)
    this.setState({ tooltip })
  }

  handleNightModeHover = (datum) => {
    if (this.props.isMobile) {
      AnalyticsApi.trackClick('daily-night-mode', ElementType.Button)
      const drawer = (
        <NightModeDrawer
          datum={datum.data}
          timePrefs={{ timezoneAware: true, timezoneName: datum.timezone }}
          onClose={this.handleDrawerClose}
        />)
      this.setState({ drawer })
      return
    }
    AnalyticsApi.trackHover('daily-night-mode')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <NightModeTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleNoteHover = (datum) => {
    AnalyticsApi.trackHover('daily-note')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <NoteTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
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
    AnalyticsApi.trackHover('daily-time-change')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <TimeChangeTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleZenModeHover = (datum) => {
    if (this.props.isMobile) {
      AnalyticsApi.trackClick('daily-zen-mode', ElementType.Button)
      const drawer = (
        <ZenModeDrawer
          datum={datum.data}
          timePrefs={{ timezoneAware: true, timezoneName: datum.timezone }}
          onClose={this.handleDrawerClose}
        />)
      this.setState({ drawer })
      return
    }
    AnalyticsApi.trackHover('daily-zen-mode')
    this.updateDatumHoverForTooltip(datum)
    const tooltip = (
      <ZenModeTooltip
        datum={datum.data}
        position={{
          top: datum.top,
          left: datum.left
        }}
        side={datum.side}
        timePrefs={datum.timePrefs}
      />)
    this.setState({ tooltip })
  }

  handleConfidentialHover = (datum) => {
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

  handleEventSuperpositionClick = (datum) => {
    AnalyticsApi.trackClick('daily-event-superposition', ElementType.Button)
    if (this.props.isMobile) {
      const drawer = (
        <EventsSuperpositionDrawer
          superpositionEvent={datum.data}
          bgPrefs={this.props.bgPrefs}
          device={this.props.device}
          timePrefs={{ timezoneAware: true, timezoneName: datum.timezone }}
          onClose={this.handleDrawerClose}
        />)
      this.setState({ drawer })
      return
    }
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
