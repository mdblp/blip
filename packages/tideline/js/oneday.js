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

/**
 * @typedef {import('./tidelinedata').Datum} Datum
 * @typedef {{ trackMetric: (category: string, action: string, name?: string, value?: number) => void; visibleDuration?: number; minWidth?: number; scrollNav?: boolean; axisGutter?: number }} OneDayOptions
 * @typedef {import('./pool').default} Pool
 * @typedef {{poolGroup:SVGGElement;id:(v?:string)=>string|OneDay;options:OneDayOptions;tidelineData:MedicalDataService;pools:Pool[];width:(v?:number)=>number|OneDay;axisGutter:()=>number;data:(td?:MedicalDataService)=>Datum[]|OneDay;setAxes:()=>OneDay;filterDataForRender:(d:Datum[])=>Datum[]}} OneDay
 */

import _ from 'lodash'
import bows from 'bows'
import moment from 'moment-timezone'
import * as d3 from 'd3'

import { MS_IN_DAY } from 'medical-domain'
import { plotScrollBar } from 'dumb'

/** Distance (in px) a finger moves before the swipe direction is locked */
const SWIPE_DIRECTION_THRESHOLD_PX = 5

const SwipeDirection = Object.freeze({
  Undetermined: 'undetermined',
  /** Pans the chart */
  Horizontal: 'horizontal',
  /** Scrolls the page */
  Vertical: 'vertical'
})

/**
 * @param {number} dx Horizontal distance since the start of the swipe
 * @param {number} dy Vertical distance since the start of the swipe
 * @returns {string} A SwipeDirection, undetermined until the finger moved enough
 */
function getSwipeDirection(dx, dy) {
  if (Math.abs(dx) < SWIPE_DIRECTION_THRESHOLD_PX && Math.abs(dy) < SWIPE_DIRECTION_THRESHOLD_PX) {
    return SwipeDirection.Undetermined
  }
  return Math.abs(dx) > Math.abs(dy) ? SwipeDirection.Horizontal : SwipeDirection.Vertical
}

/**
 * @param {import('events').EventEmitter} emitter
 * @param {OneDayOptions} options
 * @returns {OneDay} The chart manager displaying one day of diabetes data.
 */
function oneDay(emitter, options = { trackMetric: _.noop }) {
  /** @type {Console} */
  const log = bows('OneDay')

  _.defaults(options, { trackMetric: _.noop, visibleDuration: MS_IN_DAY, minWidth: 300, scrollNav: true, axisGutter: 35 })

  // basic attributes
  const nav = {
    /** Display the scroll bar below the daily graph */
    scrollNav: options.scrollNav,
    scrollNavHeight: 50,
    currentTranslation: 0,
    latestTranslation: 0,
    maxTranslation: 0,
    /** @type {d3.ZoomBehavior} */
    pan: null
  }
  /** How much time a click on pan back/forward takes (in ms): For 1 day */
  const transitionDelayFast = 500
  /** How much time a click on pan back/forward takes (in ms): For more than 1 day */
  const transitionDelaySlow = 1000
  /** How much time we delay the update of the date title + viz widgets (in ms) */
  const navigatedDelay = 200
  const minHeight = 400
  const minWidth = options.minWidth
  /** The duration (in ms) displayed in the chart */
  const visibleDuration = options.visibleDuration
  /** Left gutter, wide enough to host the guideline chips when they are drawn outside the chart */
  const axisGutter = options.axisGutter
  /** The number of days we pre-render the SVG */
  const renderDaysBuffer = 2

  /** @type {Datum[]} The currently rendered data */
  let renderedData = []
  /**
   * The dates (in ms) we asked data for from MedicalDataService.
   *
   * Used to know if we need to re-fetch new data from it, and
   * perform a new SVG render.
   */
  const renderedDataRange = {
    start: Number.MAX_SAFE_INTEGER,
    end: Number.MIN_SAFE_INTEGER
  }
  /** true when click on pan back/forward a day, during the translation */
  let inTransition = false
  let width = minWidth
  let height = minHeight
  let poolScaleHeight = 0
  let gutter = 40
  let id = 'tidelineSVGOneDay'
  /** Renders the scroll bar at a date, set by setScrollNav() */
  let renderScrollBar = null
  /** @type {{ startX: number, startY: number, startTranslation: number, direction: string } | null} The swipe in progress on the chart */
  let swipe = null

  function container(selection) {
    container.mainSVG = selection.append('svg')
    container.mainGroup = container.mainSVG.append('g').attr('id', 'tidelineMainSVG')
    // update SVG dimensions and ID
    container.mainSVG
      .attr('id', id)
      .attr('width', width)
      .attr('height', height)
      // The browser only scrolls the page vertically on the chart, a horizontal swipe pans the chart
      .style('touch-action', 'pan-y')

    container.poolGroup = container.mainGroup
      .append('g')
      .attr('id', 'tidelinePools')
      .attr('clip-path', 'url(#mainClipPath)')
    // Guideline chips are rendered in the axis gutter, i.e. outside of #mainClipPath,
    // which starts at the gutter's right edge. Drawing them inside a pool would get them
    // clipped, so they live in their own group, appended after the pools so they paint
    // on top of the data (SVG paints in DOM order).
    container.mainGroup.append('g').attr('id', 'tidelineChips')
    container.mainGroup.append('g').attr('id', 'tidelineLabels')
    container.mainGroup.append('g').attr('id', 'tidelineYAxes')

    if (nav.scrollNav) {
      container.scrollNav = container.mainGroup
        .append('g')
        .classed('x scroll', true)
        .attr('id', 'tidelineScrollNav')
    }
    container.mainSVG.insert('clipPath', '#tidelineMainSVG')
      .attr('id', 'mainClipPath')
      .append('rect')
      .attr('x', axisGutter)
      .attr('y', 0)
      .attr('width', container.width() - axisGutter)
      .attr('height', container.height())
    log.debug('Container initialized')
  }

  /** @type {Pool[]} */
  container.pools = []
  /** @type {Date[]} */
  container.endpoints = []
  /** @type {Date[]} */
  container.initialEndpoints = []
  /** @type {{[x: string]: boolean}} For each pool, what type of data it accept */
  container.dataFill = {}
  container.emitter = emitter
  container.options = options
  container.type = 'daily'
  // container.axisGutter = axisGutter;
  /** @type {SVGElement | null} */
  container.mainSVG = null
  /** @type {SVGGElement} */
  container.mainGroup = null
  /** @type {SVGGElement} */
  container.poolGroup = null
  /** @type {SVGGElement} */
  container.scrollNav = null
  /** @type {d3.AxisScale<Date>} */
  container.xScale = d3.scaleTime()
  /** @type {MedicalDataService} */
  container.tidelineData = null
  container.throttleTrackMetric = _.throttle(options.trackMetric, 10000)

  /**
   * To be updated by the daily view.
   * If true, we won't perform the 'zoom' -> scroll the view
   * while loading.
   */
  container.loadingInProgress = false

  /**
   * Throttle the navigated event, we do not need so much updates.
   * It also slow everything too much.
   * Blip chart view (daily/trends) listen to this event.
   */
  container.throttleNavigated = _.debounce(() => {
    const { center } = container.getCurrentDomain()
    container.emitter.emit('navigated', center.valueOf())
  }, navigatedDelay)

  /**
   * Use to disable the ← → buttons on the nav bar (blip/Header)
   * @param {boolean} value true if in transition
   */
  container.inTransition = (value) => {
    inTransition = value
    container.emitter.emit('inTransition', value)
  }

  container.isInTransition = () => inTransition

  /**
   * Scroll the daily view to a specific date
   * @param {Date} date The date to translate
   * @param {number} transitionDelay In ms the time to do the translation
   */
  container.panToDate = function panToDate(date, transitionDelay = transitionDelayFast) {
    if (container.loadingInProgress) {
      return
    }

    const domain = container.getCurrentDomain()
    const nDays = Math.round(10 * (date.valueOf() - domain.center.valueOf()) / MS_IN_DAY) / 10.0
    options.trackMetric('data_visualization', 'daily_pan_date', nDays > 0 ? 'forward': 'back', Math.abs(nDays))

    const currentPosition = container.xScale(domain.center)
    const wantedPosition = container.xScale(date)
    let translationAmount = wantedPosition - currentPosition
    if (nav.currentTranslation - translationAmount < 0) {
      translationAmount = nav.currentTranslation
    } else if (nav.currentTranslation - translationAmount > nav.maxTranslation) {
      translationAmount = nav.currentTranslation - nav.maxTranslation
    }

    nav.currentTranslation -= translationAmount
    container.inTransition(true)

    const zoomTransition = d3.transition()
      .duration(transitionDelay)
      .tween('zoom', () => {
        const ix = d3.interpolateNumber(nav.currentTranslation + translationAmount, nav.currentTranslation)

        return function(t) {
          if (nav.pan !== null) {
            nav.pan.scaleBy(container.mainGroup, container.xScale)
            container.mainGroup.call(nav.pan.transform, d3.zoomIdentity.translate(ix(t), 0))
          }
        }
      })
      .on('end', () => {
        if (container.mainSVG === null) {
          // Callback after destroy
          // we must do nothing
          log.debug('transition ends: destroyed, nothing to do')
          return
        }

        container.navString(true)
        container.inTransition(false)
      })

    container.mainGroup.transition(zoomTransition)
  }

  container.panForward = function() {
    const domain = container.getCurrentDomain()
    container.panToDate(new Date(domain.center.valueOf() + MS_IN_DAY))
  }

  container.panBack = function() {
    const domain = container.getCurrentDomain()
    container.panToDate(new Date(domain.center.valueOf() - MS_IN_DAY))
  }

  /**
   *
   * @param {Pool} pool
   * @returns {number} Pool index position
   */
  container.addPool = function addPool(pool) {
    const idx = container.pools.length
    container.pools.push(pool)
    return idx
  }

  container.poolScaleHeight = function(pools) {
    if (!arguments.length) return poolScaleHeight

    let cumHeightRatio = 0
    let cumGutterWeight = 0
    pools.forEach((pool) => {
      cumHeightRatio += pool.heightRatio()
      cumGutterWeight += pool.gutterWeight()
    })
    gutter = 0.25 * (container.height() / cumHeightRatio)
    const scrollNavHeight = nav.scrollNav ? nav.scrollNavHeight : 0
    const totalPoolsHeight = container.height() - scrollNavHeight - (cumGutterWeight * gutter)
    poolScaleHeight = totalPoolsHeight / cumHeightRatio
    return container
  }

  container.arrangePools = function() {
    const visiblePools = container.pools.filter((pool) => !pool.hidden())
    container.poolScaleHeight(visiblePools)
    visiblePools.forEach((pool) => {
      pool.height(poolScaleHeight)
    })
    let currentYPosition = 0
    visiblePools.forEach((pool) => {
      currentYPosition += gutter * pool.gutterWeight()
      pool.yPosition(currentYPosition)
      currentYPosition += pool.height()
      pool.group().attr('transform', 'translate(0,' + pool.yPosition() + ')')
      if (pool.hidden()) {
        pool.group().attr('display', 'none')
      }
    })
  }

  container.getCurrentDomain = function() {
    /** @type {Date[]} */
    const currentDomain = container.xScale.domain()
    const start = currentDomain[0]
    const end = currentDomain[1]
    const center = new Date(start.valueOf() + visibleDuration / 2)
    return { start, end, center }
  }

  /**
   * Update the navigation datetime & button back/forth day
   * in blip daily view
   * @param {boolean} force Emit 'navigated' event without delay
   */
  container.navString = function navString(force = false) {
    const domain = container.getCurrentDomain()

    if (force) {
      container.emitter.emit('navigated', domain.center.valueOf())
    } else if (!inTransition) {
      container.throttleNavigated()
    }
    // else {
    // - Pan back/forward in progress
    // - Manual scrolling with the bar
    // If true, it will be done at the transition end, we do not want
    // to do it now, because is slow the scrolling too much
    // }
  }

  // getters only
  container.svg = () => container.mainSVG
  container.axisGutter = () => axisGutter

  container.isUpdateRenderedDataRangeNeeded = function() {
    if (renderedData.length > 0) {
      /** @type {[Date, Date]} */
      const displayedDomain = container.xScale.domain()
      const startDisplayDate = displayedDomain[0].valueOf()
      const endDisplayDate = displayedDomain[1].valueOf()

      const isNeeded =
        renderedDataRange.start > startDisplayDate
        || startDisplayDate > renderedDataRange.end
        || renderedDataRange.start > endDisplayDate
        || endDisplayDate > renderedDataRange.end

      return isNeeded
    }

    return true
  }

  // chainable methods
  container.setAxes = function() {
    // set the domain and range for the main tideline x-scale
    container.xScale.domain([container.initialEndpoints[0], container.initialEndpoints[1]])
    container.xScale.range([axisGutter, width])

    nav.maxTranslation = -container.xScale(container.endpoints[0]) + axisGutter

    container.pools.forEach((pool) => {
      pool.xScale(container.xScale.copy())
    })

    return container
  }

  /**
   * Render the data to the SVG.
   * @param {boolean} force True to force a re-render after new data where loaded from the API
   */
  container.renderPoolsData = function(force = false) {
    if (force || container.isUpdateRenderedDataRangeNeeded()) {
      container.updateRenderedData()
      if (renderedData.length > 0) {
        const pools = container.pools
        for (let i = 0; i < pools.length; i++) {
          try {
            pools[i].render(renderedData, force)
          } catch (e) {
            log.error(e)
          }
        }
      }
    }
  }

  container.onPan = (event) => {
    const { initialXScale, pools, mainGroup, loadingInProgress } = container

    if (loadingInProgress) {
      return
    }

    const { maxTranslation } = nav
    // /** @type {d3.D3ZoomEvent} */
    const transform = event.transform
    /** @type {number} */
    let translateX = transform.x

    if (Number.isNaN(translateX)) {
      return
    }

    if (translateX < 0) {
      translateX = 0
    } else if (translateX > maxTranslation) {
      translateX = maxTranslation
    }

    container.xScale = transform.rescaleX(initialXScale)

    nav.latestTranslation = translateX

    for (let i = 0; i < pools.length; i++) {
      pools[i].pan(translateX)
    }

    /** @type {[Date, Date]} Get the new domain (scroll date position) */
    const domain = container.xScale.domain()

    mainGroup.select('#tidelineAnnotations').attr('transform', `translate(${translateX},0)`)
    if (renderScrollBar !== null) {
      container.scrollNav.datum(domain[0]).call(renderScrollBar)
    }

    container.renderPoolsData()
  }

  container.onPanEnd = () => {
    nav.currentTranslation = nav.latestTranslation

    container.navString()
  }

  container.setNav = function() {
    const { xScale } = container

    // The d3 zoom behaviour is only used to pan: the scale is locked at 1
    // Touch is handled below: d3 zoom cancels every touchmove, which blocks the vertical page scroll on mobile
    nav.pan = d3.zoom()
      .scaleExtent([1, 1])
      .filter((event) => !event.type.startsWith('touch') && !event.ctrlKey && !event.button)
    nav.pan.on('zoom', (event) => container.onPan(event))
    nav.pan.on('end', container.onPanEnd)

    container.initialXScale = xScale.copy()

    container.mainGroup.call(nav.pan)

    container.mainGroup
      .on('touchstart.swipe', container.onSwipeStart)
      .on('touchmove.swipe', container.onSwipeMove, { passive: false })
      .on('touchend.swipe touchcancel.swipe', container.onSwipeEnd)

    return container
  }

  /** Touch on the chart: a horizontal swipe pans the chart, a vertical swipe lets the page scroll */
  container.onSwipeStart = (event) => {
    if (swipe !== null && swipe.direction === SwipeDirection.Horizontal) {
      // Another finger touched the chart during the pan: end the pan
      container.onManualPanEnd()
    }
    const isPanAllowed = event.touches.length === 1 && !container.loadingInProgress
    if (!isPanAllowed) {
      swipe = null
      return
    }
    const touch = event.touches[0]
    swipe = {
      startX: touch.clientX,
      startY: touch.clientY,
      startTranslation: nav.currentTranslation,
      direction: SwipeDirection.Undetermined
    }
  }

  container.onSwipeMove = (event) => {
    if (swipe === null || swipe.direction === SwipeDirection.Vertical) {
      return // Let the browser scroll the page
    }
    if (event.touches.length > 1) {
      // Another finger touched the screen outside the chart: its touchstart never reached onSwipeStart
      container.onSwipeEnd()
      return
    }
    const touch = event.touches[0]
    const dx = touch.clientX - swipe.startX
    const dy = touch.clientY - swipe.startY

    if (swipe.direction === SwipeDirection.Undetermined) {
      swipe.direction = getSwipeDirection(dx, dy)
      if (swipe.direction === SwipeDirection.Horizontal && !event.cancelable) {
        // The browser already scrolls the page: the chart can't pan
        swipe.direction = SwipeDirection.Vertical
      }
      if (swipe.direction !== SwipeDirection.Horizontal) {
        return
      }
      container.onManualPanStart()
    }

    event.preventDefault() // Block the page scroll while panning
    // Stop at the ends of the data: the date of the view is computed from the unclamped translation
    const translation = Math.min(Math.max(swipe.startTranslation + dx, 0), nav.maxTranslation)
    container.mainGroup.call(nav.pan.transform, d3.zoomIdentity.translate(translation, 0))
  }

  container.onSwipeEnd = () => {
    if (swipe !== null && swipe.direction === SwipeDirection.Horizontal) {
      container.onManualPanEnd()
    }
    swipe = null
  }

  /** Pan by the user with the scroll bar thumb or a swipe on the chart */
  container.onManualPanStart = () => {
    container.inTransition(true)
  }

  /** @param {Date} date The date at the thumb position: the new left edge of the view */
  container.onScrollBarDrag = (date) => {
    nav.currentTranslation += -container.xScale(date) + axisGutter
    container.mainGroup.call(nav.pan.transform, d3.zoomIdentity.translate(nav.currentTranslation, 0))
  }

  container.onManualPanEnd = () => {
    if (container.mainSVG === null) {
      // Drag ended after destroy
      return
    }
    container.navString(true)
    container.inTransition(false)
    container.throttleTrackMetric('data_visualization', 'daily_drag_view')
  }

  container.setScrollNav = function() {
    if (!nav.scrollNav) {
      return container
    }
    container.scrollNav.attr('transform', `translate(0,${height - (nav.scrollNavHeight * 2 / 5)})`)

    renderScrollBar = plotScrollBar({
      start: container.endpoints[0],
      end: container.initialEndpoints[0],
      width,
      axisGutter,
      canDrag: () => nav.pan !== null && !container.loadingInProgress,
      onDragStart: container.onManualPanStart,
      onDrag: container.onScrollBarDrag,
      onDragEnd: container.onManualPanEnd
    })
    container.scrollNav.datum(container.xScale.domain()[0]).call(renderScrollBar)

    return container
  }

  /**
   * Scroll the daily view to a specific date
   * @param {number} epochLocation The date to display (center of view)
   */
  container.setAtDate = function setAtDate(epochLocation) {
    // This may look counter intuitive at first
    // But it is needed in the following case:
    // We have scroll far enough in the past
    // to require a renderPoolsData(), then we switch
    // to another view (basics, trends whatever)
    // and come back.
    // Almost nothing is render.
    // We need to perform a pre-rendering, to be sure
    // everything is in place
    container.renderPoolsData()

    const start = new Date(epochLocation - visibleDuration / 2)

    // A date beyond the navigation limits (saved URL, mobile/desktop switch) is moved to the nearest limit
    nav.currentTranslation = Math.min(Math.max(-container.xScale(start) + axisGutter, 0), nav.maxTranslation)
    container.mainGroup.call(nav.pan.transform, d3.zoomIdentity.translate(nav.currentTranslation, 0))
  }

  /** Jump the daily view to the most recent date, with a smooth pan */
  container.setToMostRecent = function setToMostRecent() {
    const domain = container.getCurrentDomain()
    const newDateMS = container.initialEndpoints[1].valueOf() - visibleDuration / 2
    const transitionDelay = Math.abs(domain.center.valueOf() - newDateMS) > MS_IN_DAY ? transitionDelaySlow : transitionDelayFast
    container.panToDate(new Date(newDateMS), transitionDelay)
  }

  container.destroy = function() {
    log.info('Destroying chart container...')
    container.mainSVG
      .attr('id', 'tidelineMainSVGDeleted')
      .style('display', 'none')
    // Cancel any navigated in progress
    container.throttleNavigated.cancel()
    // Cancel any trackMetric in progress
    container.throttleTrackMetric.cancel()
    if (nav.pan !== null) {
      // d3 has no function to un-subsribe to an event
      nav.pan.on('start', _.noop)
      nav.pan.on('zoom', _.noop)
      nav.pan.on('end', _.noop)
    }
    container.mainGroup.on('.swipe', null)
    container.emitter.removeAllListeners()
    container.mainSVG.remove()
    container.pools.forEach(pool => pool.destroy())
    // Help the garbage collector
    // we leak too much memory already
    emitter = null
    options = null
    renderedData = null
    nav.pan = null
    container.xScale = null
    container.mainSVG = null
    container.mainGroup = null
    container.poolGroup = null
    container.scrollNav = null
    renderScrollBar = null
    container.dataFill = null
    container.endpoints = null
    container.initialEndpoints = null
    container.emitter = null
    container.options = null
    container.pools = null
    container.throttleNavigated = null
    container.tidelineData = null
    container.throttleTrackMetric = null
  }

  // getters and setters
  container.id = function(x) {
    if (!arguments.length) return id
    if (x.search('tideline') !== -1) {
      id = x.replace('tideline', 'tidelineSVGOneDay')
    } else {
      id = 'tidelineSVGOneDay'
    }
    return container
  }

  container.width = function(x) {
    if (!arguments.length) return width
    if (x >= minWidth) {
      width = x
    } else {
      width = minWidth
    }
    return container
  }

  container.height = function(x) {
    if (!arguments.length) return height
    let totalHeight = x
    if (nav.scrollNav) {
      totalHeight += nav.scrollNavHeight
    }
    if (totalHeight >= minHeight) {
      height = x
    } else {
      height = minHeight
    }
    return container
  }

  container.latestTranslation = function(x) {
    log.debug('latestTranslation', { x, latestTranslation: nav.latestTranslation })
    if (!arguments.length) return nav.latestTranslation
    nav.latestTranslation = x
    return container
  }

  container.currentTranslation = function(x) {
    if (!arguments.length) return nav.currentTranslation
    nav.currentTranslation = x
    return container
  }

  container.data = function(/** @type {MedicalDataService} */ td) {
    if (td !== undefined) {
      container.tidelineData = td
    } else if (container.tidelineData === null) {
      return []
    } else {
      return container.tidelineData.data
    }

    if (_.isEmpty(td.data)) {
      throw new Error("Sorry, I can't render anything without /some/ data.")
    } else if (td.data.length < 2) {
      throw new Error("Sorry, I can't render anything with only *one* datapoint.")
    }

    if (container.loadingInProgress) {
      return container
    }

    const lastTimezone = td.getLastTimezone()
    const first = moment.utc(td.endpoints[0])
    const last = moment.utc(td.endpoints[1])

    if (last.valueOf() - first.valueOf() < MS_IN_DAY) {
      log.error('The endpoints of your data are less than 24 hours apart.')
    }

    // The chart can't be panned further than the most recent displayed range
    const visibleEnd = moment.utc(td.getMostRecentVisibleEnd(visibleDuration))
    const visibleStart = moment.utc(visibleEnd).tz(lastTimezone)
    if (visibleDuration === MS_IN_DAY) {
      // Keep the calendar day subtraction (DST aware)
      visibleStart.subtract(1, 'day')
    } else {
      visibleStart.subtract(visibleDuration, 'milliseconds')
    }
    // initialEndpoints ~= set the zoom (time axis) value of the displayed chart
    container.initialEndpoints = [visibleStart.toDate(), visibleEnd.toDate()]
    container.endpoints = [first.toDate(), last.toDate()]

    return container
  }

  container.updateRenderedData = function rData() {
    if (container.tidelineData.data === null) {
      // FIXME: We may have some nasty callback here
      // We are currently fetching&processing data from the API
      log.warn('FIXME: updateRenderedData: tidelineData.data is null')
      renderedData = []
      renderedDataRange.start = Number.MAX_SAFE_INTEGER
      renderedDataRange.end = Number.MIN_SAFE_INTEGER
    } else {
      const domain = container.xScale.domain()
      const start = moment.utc(domain[0]).subtract(renderDaysBuffer, 'day')
      const end = moment.utc(domain[1]).add(renderDaysBuffer, 'day')
      renderedDataRange.start = start.valueOf()
      renderedDataRange.end = end.valueOf()
      renderedData = container.tidelineData.filterByDate(renderedDataRange.start - 1 , renderedDataRange.end, + 1)
    }
  }

  /**
   * Filter for special data. Do like updateRenderedData().
   * Used for zenMode, physicalActivities...
   * @param {Datum[]} data Array of tideline datum
   * @returns {Datum[]} A filtered array of datum to be displayed
   */
  container.filterDataForRender = function filterDataForRender(data) {
    let { start, end } = renderedDataRange
    start -= 1
    end += 1

    const isInRange = (/** @type {Datum} */ d) => {
      return (d.epoch > start || (Number.isInteger(d.epochEnd) && d.epochEnd > start)) && d.epoch < end
    }

    if (Array.isArray(data)) {
      return data.filter(isInRange)
    }
    return []
  }

  container.createMessage = async (message) => {
    container.tidelineData.addMessage(message)
    // We can assume chart.tidelineData.grouped.message is an array
    const tdMessage = container.tidelineData.medicalData.messages.find((d) => d.id === message.id)
    if (typeof tdMessage === 'object') {
      // Force a re-render so the new note is picked up by plotNote
      container.renderPoolsData(true)
      return true
    }
    return false
  }

  container.editMessage = (message) => {
    const updateMessage = container.tidelineData.editMessage(message)
    if (updateMessage !== null) {
      // Force a re-render so the edited note is picked up by plotNote
      container.renderPoolsData(true)
      return true
    }
    return false
  }

  return container
}

export default oneDay
