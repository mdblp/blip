/*
 * Copyright (c) 2014-2026, Diabeloop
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

import * as d3 from 'd3'
import autoMealIcon from 'auto-meal.svg'
import _ from 'lodash'

import { type AutoMealEvent } from 'medical-domain'
import { PLOT_DIMENSIONS } from '../../../../models/constants/plot.constants'
import { DailyPlotElement } from '../../../../models/enums/daily-plot-element.enum'
import { type PlotFunction } from '../../../../models/plot-methods/plot-function.model'
import { type PlotOptions } from '../../../../models/plot-methods/plot-options.model'
import { type PlotSelection } from '../../../../models/plot-methods/plot-selection.model'
import { type Pool } from '../../../../models/plot-methods/pool.model'
import { drawCircle, drawImage, bindElementHoverOrTap, xPos } from '../../../../utils/daily-chart/daily-chart.util'
import { createIdGenerator } from '../../../../utils/id-generator/id-generator.util'

// ID generator for consistent element identification
const idGen = createIdGenerator(DailyPlotElement.AutoMeal)

// Image dimensions for auto meal icon
const IMAGE_WIDTH = 24
const IMAGE_HEIGHT = 24
const IMAGE_CENTER_Y = 6

// Badge "A" at the top right of the icon
const BADGE_RADIUS = 6.5
const BADGE_OFFSET_X = 10.5
const BADGE_OFFSET_Y = -9.5

type AutoMealOptions = PlotOptions<AutoMealEvent>

const defaults: Partial<AutoMealOptions> = {
  xScale: null
}

/**
 * Plot auto meal events in the diabetes management timeline
 *
 * auto meal events represent occasions when the patient indicated they would be eating soon
 * but did not specify carbohydrate amounts. These are displayed as icons with surrounding circles.
 *
 * Visual Features:
 * - Circle background for visibility
 * - Icon overlay showing auto meal symbol
 * - Positioned on timeline based on event timestamp
 *
 * @param pool - The rendering pool containing scale and dimensions
 * @param opts - Configuration options including scales, data, and event handlers
 * @returns A function that renders auto meal events when called with a D3 selection
 *
 * @example
 * ```typescript
 * const plot = plotAutoMeal(pool, {
 *   tidelineData,
 *   onElementHover: (event) => showTooltip(event.data)
 * })
 * selection.call(plot)
 * ```
 */
export const plotAutoMeal = (
  pool: Pool<AutoMealEvent>,
  opts: Partial<AutoMealOptions> = {}
): PlotFunction<AutoMealEvent> => {
  const options = _.defaults(opts, defaults) as AutoMealOptions

  return (selection: PlotSelection<AutoMealEvent>): void => {
    // Initialize xScale from pool
    options.xScale = pool.xScale().copy()

    if (!options.xScale) {
      throw new Error('xScale is not initialized')
    }

    const xScale = options.xScale
    const yPos = PLOT_DIMENSIONS.COMMON_RADIUS + PLOT_DIMENSIONS.COMMON_PADDING

    // Helper functions using closure variables
    const getXPos = (d: AutoMealEvent): number => xPos(d, xScale)
    const getImageX = (d: AutoMealEvent): number => getXPos(d) - IMAGE_WIDTH / 2

    // Enter callback: create new elements
    const createAutoMealElements = (
      enter: d3.Selection<d3.EnterElement, AutoMealEvent, SVGGElement, unknown>,
      autoMealGroupSelector: string
    ): d3.Selection<SVGGElement, AutoMealEvent, SVGGElement, unknown> => {
      const group = enter
        .append('g')
        .classed(autoMealGroupSelector, true)
        .attr('id', idGen.groupId)
        .attr('data-testid', (d: AutoMealEvent) => idGen.testId(d))

      // Draw background circle for visibility
      drawCircle<AutoMealEvent>(
        group,
        getXPos,
        yPos,
        'd3-circle-auto-meal',
        (d: AutoMealEvent) => idGen.elementId(d, 'circle')
      )

      // Draw auto meal icon
      drawImage<AutoMealEvent>(
        group,
        getImageX,
        IMAGE_CENTER_Y,
        IMAGE_HEIGHT,
        IMAGE_WIDTH,
        autoMealIcon
      )

      group.append('circle')
        .attr('class', 'd3-auto-meal-badge')
        .attr('cx', (d: AutoMealEvent) => getXPos(d) + BADGE_OFFSET_X)
        .attr('cy', yPos + BADGE_OFFSET_Y)
        .attr('r', BADGE_RADIUS)
        .attr('stroke', 'white')
        .attr('stroke-width', 1.5)
        .style('fill', 'var(--bolus-auto-meal)')

      group.append('text')
        .text('A')
        .attr('class', 'd3-auto-meal-badge-text')
        .attr('x', (d: AutoMealEvent) => getXPos(d) + BADGE_OFFSET_X)
        .attr('y', yPos + BADGE_OFFSET_Y)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'central')
        .attr('font-size', 9)
        .attr('font-weight', 'bold')
        .attr('fill', 'white')

      return group
    }

    // Update callback: update existing elements
    const updateAutoMealElements = (
      update: d3.Selection<SVGGElement, AutoMealEvent, SVGGElement, unknown>
    ): d3.Selection<SVGGElement, AutoMealEvent, SVGGElement, unknown> => {
      // Update circle position and size
      update.select('circle:not(.d3-auto-meal-badge)')
        .attr('cx', getXPos)
        .attr('cy', yPos)
        .attr('r', PLOT_DIMENSIONS.COMMON_RADIUS)

      // Update image position
      update.select('image')
        .attr('x', getImageX)
        .attr('y', IMAGE_CENTER_Y)

      update.select('.d3-auto-meal-badge')
        .attr('cx', (d: AutoMealEvent) => getXPos(d) + BADGE_OFFSET_X)
      update.select('.d3-auto-meal-badge-text')
        .attr('x', (d: AutoMealEvent) => getXPos(d) + BADGE_OFFSET_X)

      return update
    }

    selection.each(function (this: SVGGElement) {
      // Step 1: Get filtered data from pool
      const autoMealEvents = pool.filterDataForRender(
        options.tidelineData.medicalData.eatingShortlyEvents
      )
      const autoMealGroupSelector = `d3-${DailyPlotElement.AutoMeal}-group`

      // Step 2: Early exit if no data
      if (autoMealEvents.length < 1) {
        d3.select(this).selectAll(`g.${autoMealGroupSelector}`).remove()
        return
      }

      // Step 3: Data join with enter/update/exit pattern
      const allAutoMealEvents = d3.select(this)
        .selectAll<SVGGElement, AutoMealEvent>(`g.${autoMealGroupSelector}`)
        .data(autoMealEvents, (d: AutoMealEvent) => d.id)

      const autoMealGroup = allAutoMealEvents.join(
        enter => createAutoMealElements(enter, autoMealGroupSelector),
        update => updateAutoMealElements(update),
        exit => exit.remove()
      )

      // Step 4: Set up event handlers
      bindElementHoverOrTap(autoMealGroup, options.onElementHover)
        .on('mouseout', function (this: SVGGElement) {
          options.onElementOut()
        })
    })
  }
}

