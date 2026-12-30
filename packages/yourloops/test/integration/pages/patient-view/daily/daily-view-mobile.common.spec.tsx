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

import dayjs from 'dayjs'
import WeekDays from 'medical-domain/dist/src/domains/models/time/enum/weekdays.enum'
import { act } from 'react'
import { weekArrayPlugin, weekdaysPlugin } from '../../../../../lib/dayjs'
import { AppUserRoute } from '../../../../../models/enums/routes.enum'
import { patient2Info } from '../../../data/patient.api.data'
import { mockAnalyticsApi } from '../../../mock/analytics.api.mock'
import { mockDataAPI } from '../../../mock/data.api.mock'
// Imported after data.api.mock because of a circular dependency between the two files
import { getCompleteDailyViewData, getCompleteDailyViewDataDblg2, getTimezoneChangeData } from '../../../mock/complete-daily-view-data'
import { mockErrorApi } from '../../../mock/error.api.mock'
import { mockMobileElementWidth, mockMobileScreen } from '../../../mock/mobile-screen.mock'
import { mockNotesApi } from '../../../mock/notes.api.mock'
import { mockPatientLogin } from '../../../mock/patient-login.mock'
import { mockWindowResizer } from '../../../mock/window-resizer.mock'
import { type Router } from '../../../models/router.model'
import {
  testDailyViewChartMobile,
  testDailyViewMobileDateBeyondMostRecent,
  testDailyViewMobileDrawers,
  testDailyViewNarrowWindowWithMouse,
  testDailyViewXAxisMobileTimezoneChange
} from '../../../use-cases/patient-data-visualisation'
import { renderPage } from '../../../utils/render'

describe('Daily view on mobile for anyone', () => {
  const dailyRoute = AppUserRoute.Daily

  beforeEach(() => {
    mockWindowResizer()
    mockPatientLogin(patient2Info)
    mockErrorApi()
    mockAnalyticsApi()
    mockNotesApi()
    mockMobileScreen()
    mockMobileElementWidth()
  })

  afterEach(() => {
    window.ResizeObserver = ResizeObserver
    jest.restoreAllMocks()
  })

  it('should render the chart adapted to mobile screens', async () => {
    const data = getCompleteDailyViewData()
    // Data on the previous day, to be able to navigate by 24 hours
    data.data.cbg.push({
      ...data.data.cbg[0],
      id: 'previousDayCbgId',
      epoch: 1659873600000,
      normalTime: '2022-08-07T12:00:00.000Z',
      localDate: '2022-08-07',
      isoWeekday: WeekDays.Sunday,
      msPer24: 50400000
    })
    mockDataAPI(data)
    dayjs.extend(weekArrayPlugin)
    dayjs.extend(weekdaysPlugin)

    let router: Router
    await act(async () => {
      router = renderPage(dailyRoute)
    })

    await testDailyViewChartMobile(router)
  })

  it('should display the most recent hours when the date of the URL is after them', async () => {
    mockDataAPI(getCompleteDailyViewData())

    let router: Router
    await act(async () => {
      router = renderPage(`${dailyRoute}?date=2022-08-09T12:00:00.000Z`)
    })

    await testDailyViewMobileDateBeyondMostRecent(router)
  })

  it('should open a drawer instead of a tooltip when tapping a data element, and a tooltip when tapping a stat info icon', async () => {
    mockDataAPI(getCompleteDailyViewDataDblg2())
    await act(async () => {
      renderPage(dailyRoute)
    })

    await testDailyViewMobileDrawers()
  })

  it('should only open the hover tooltip when tapping a CBG in a narrow window with a mouse', async () => {
    mockMobileScreen('hover')
    mockDataAPI(getCompleteDailyViewDataDblg2())
    await act(async () => {
      renderPage(dailyRoute)
    })

    await testDailyViewNarrowWindowWithMouse()
  })

  it('should label each hourly tick in the timezone in effect at its time', async () => {
    mockDataAPI(getTimezoneChangeData())
    await act(async () => {
      renderPage(dailyRoute)
    })

    await testDailyViewXAxisMobileTimezoneChange()
  })
})
