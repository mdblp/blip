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

import { getPatientDisplayInfo } from '../../../../../../../pages/patient-view/patient-profile/sections/personal-information/patient-personal-information.util'
import { createPatient } from '../../../../../common/utils'

describe('getPatientDisplayInfo', () => {
  it('should display -- for the missing numbers and N/A for the missing text and dates', () => {
    const patient = createPatient('patientId')
    patient.profile = { ...patient.profile, birthdate: undefined, weight: undefined, height: undefined }
    patient.settings = { ...patient.settings, a1c: undefined, insulinType: undefined }

    const info = getPatientDisplayInfo(patient)

    expect(info.age).toBe('--')
    expect(info.hba1c).toBe('--')
    expect(info.weight).toBe('--')
    expect(info.height).toBe('--')
    expect(info.insulinType).toBe('N/A')
    expect(info.equipmentDate).toBe('N/A')
  })

  it('should display the weight and height with their unit when they are there', () => {
    const patient = createPatient('patientId')
    patient.profile = { ...patient.profile, weight: { value: 70, unit: 'kg' }, height: { value: 170, unit: 'cm' } }

    const info = getPatientDisplayInfo(patient)

    expect(info.weight).toBe('70 kg')
    expect(info.height).toBe('170 cm')
  })
})
