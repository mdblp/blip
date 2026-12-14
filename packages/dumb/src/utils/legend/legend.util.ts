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
import { t } from 'i18next'
import { CSS_CLASSES } from '../../models/constants/plot.constants'

export enum LegendShape {
  Circle = 'circle',
  Rect = 'rect',
  Ride = 'ride'
}

export interface LegendEntry {
  label: string
  shape: LegendShape
  className?: string
}

export const BOLUS_LEGEND_CLASSES = `${CSS_CLASSES.BOLUS} ${CSS_CLASSES.BOLUS_LEGEND_RECT}`

const BOLUS_RIDE_X = -12
/** The two triangles of the override (ride) shape, pointing to each other */
export const BOLUS_RIDE_PATHS = [`M ${BOLUS_RIDE_X} -12 l 5 5 l -10 0 z`, `M ${BOLUS_RIDE_X} 0 l 5 -5 l -10 0 z`]

// Entries are listed in reading order (from left to right in the chart legend, from top to bottom in the legend drawer)
export const getCarbsLegendEntries = (): LegendEntry[] => [
  { label: t('Carbs'), shape: LegendShape.Circle, className: CSS_CLASSES.CARB_LEGEND_CIRCLE },
  { label: t('Rescuecarbs'), shape: LegendShape.Circle, className: CSS_CLASSES.RESCUE_CARB_LEGEND_CIRCLE }
]

export const getBolusLegendEntries = (shouldDisplayEatingShortly: boolean): LegendEntry[] => [
  { label: t('Meal Bolus'), shape: LegendShape.Rect, className: CSS_CLASSES.BOLUS_MEAL },
  ...(shouldDisplayEatingShortly ? [
    { label: t('meal-without-carb-counting'), shape: LegendShape.Rect, className: CSS_CLASSES.BOLUS_EATING_SHORTLY }
  ] : []),
  { label: t('Correction'), shape: LegendShape.Rect, className: CSS_CLASSES.BOLUS_CORRECTION },
  { label: t('Manual Bolus'), shape: LegendShape.Rect, className: CSS_CLASSES.BOLUS_MANUAL },
  { label: t('bolus_pen'), shape: LegendShape.Rect, className: CSS_CLASSES.BOLUS_PEN },
  { label: t('Undelivered'), shape: LegendShape.Rect, className: CSS_CLASSES.BOLUS_UNDELIVERED },
  { label: t('Override'), shape: LegendShape.Ride }
]
