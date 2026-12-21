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

import { render } from '@testing-library/react'
import React from 'react'
import { MemoryRouter } from 'react-router-dom'
import MetricsLocationListener from '../../../components/MetricsLocationListener'
import metrics from '../../../lib/metrics'

jest.mock('@fontsource/roboto', () => ({}))
jest.mock('branding/global.css', () => ({}), { virtual: true })

describe('MetricsLocationListener', () => {
  const getTrackedUrl = (url: string): string => {
    const sendSpy = jest.spyOn(metrics, 'send').mockImplementation(() => undefined)
    render(
      <MemoryRouter initialEntries={[url]}>
        <MetricsLocationListener />
      </MemoryRouter>
    )
    const call = sendSpy.mock.calls.find(([, action]) => action === 'setCustomUrl')
    sendSpy.mockRestore()
    return call[2]
  }

  it('should hide team and patient ids and keep the other pages unchanged', () => {
    expect(getTrackedUrl('/dashboard')).toBe('/dashboard')
    expect(getTrackedUrl('/daily')).toBe('/daily')
    expect(getTrackedUrl('/teams/private/patients')).toBe('/teams/private/patients')
    expect(getTrackedUrl('/teams/64f1a2b3c4d5e6f7a8b9c0d1/patients')).toBe('/teams/teamid/patients')
    expect(getTrackedUrl('/teams/64f1a2b3c4d5e6f7a8b9c0d1/patients/a1b2c3d4e5/daily')).toBe('/teams/teamid/patients/userid/daily')
    expect(getTrackedUrl('/teams/private/patients/a1b2c3d4e5/trends')).toBe('/teams/private/patients/userid/trends')
    expect(getTrackedUrl('/login?login=foo@bar.com&lang=fr')).toBe('/login?login=confidential&lang=fr')
  })
})
