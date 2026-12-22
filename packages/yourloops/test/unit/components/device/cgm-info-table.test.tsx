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

import React from 'react'
import { render, screen } from '@testing-library/react'
import { CGMName } from 'medical-domain'
import { CgmInfoTable } from '../../../../components/device/cgm-info-table'

describe('CgmInfoTable', () => {
  it('should display N/A, not "Invalid date", for the missing dates of a G6', () => {
    render(<CgmInfoTable cgm={{ manufacturer: 'Dexcom', name: CGMName.G6, expirationDate: '', endOfLifeTransmitterDate: '' }} />)

    expect(screen.queryByText(/Invalid date/i)).not.toBeInTheDocument()
    expect(screen.getByText('Cgm sensor expiration date').closest('li')).toHaveTextContent(/^Cgm sensor expiration dateN\/A$/)
    expect(screen.getByText('Cgm transmitter end of life').closest('li')).toHaveTextContent(/^Cgm transmitter end of lifeN\/A$/)
  })

  it('should display the dates that are there', () => {
    render(<CgmInfoTable cgm={{ manufacturer: 'Dexcom', name: CGMName.G6, expirationDate: '2026-12-22T10:00:00Z', endOfLifeTransmitterDate: '2027-03-01T10:00:00Z' }} />)

    expect(screen.getByText('Cgm sensor expiration date').closest('li')).toHaveTextContent(/2026/)
    expect(screen.getByText('Cgm transmitter end of life').closest('li')).toHaveTextContent(/2027/)
  })
})
