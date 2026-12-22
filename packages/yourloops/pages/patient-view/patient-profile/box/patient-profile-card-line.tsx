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

import React, { type FC, type ReactNode } from 'react'
import Typography from '@mui/material/Typography'

interface PatientProfileCardLineProps {
  label: string
  value: ReactNode
  suffix?: string
  dataTestId: string
}

export const PatientProfileCardLine: FC<PatientProfileCardLineProps> = ({ label, value, suffix, dataTestId }) => {
  return (
    <>
      {/* The label wraps on narrow screens, the value keeps at least 40% of the row */}
      <Typography variant="body2" sx={{ minWidth: 0, paddingRight: 2 }}>{label}</Typography>
      <Typography
        variant="body2"
        component="div"
        sx={{ minWidth: '40%', textAlign: 'right', wordBreak: 'break-word' }}
        data-testid={`${dataTestId}-value`}
      >
        <span className="bold">{value}</span>
        {suffix && ` ${suffix}`}
      </Typography>
    </>
  )
}
