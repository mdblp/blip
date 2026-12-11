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

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import React, { FC } from 'react'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import BasicDropdown from '../dropdown/basic-dropdown'
import { MonitoringAlertSubtitle } from './monitoring-alert-subtitle'

interface DropdownWithLabelProps {
  title: string
  isReadonly: boolean
  label: string
  id: string
  dataTestId: string
  value: string
  values: string[]
  error: boolean
  onSelect: (value: string) => void
}

export const DropdownWithLabel: FC<DropdownWithLabelProps> = (props) => {
  const { title, isReadonly, label, id, dataTestId, value, values, error, onSelect } = props
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  return (
    <>
      <MonitoringAlertSubtitle label={title} />
      <Box data-testid={dataTestId} sx={{ display: 'flex', alignItems: 'center', width: isMobile ? '100%' : undefined }}>
        {!isMobile && <Typography>{label}</Typography>}
        <Box sx={{ ml: isMobile ? 0 : 1, width: isMobile ? '100%' : undefined }}>
          <BasicDropdown
            disabled={isReadonly}
            id={id}
            ariaLabel={label}
            label={isMobile ? label : undefined}
            value={value}
            values={values}
            error={error}
            onSelect={onSelect}
          />
        </Box>
      </Box>
    </>
  )
}
