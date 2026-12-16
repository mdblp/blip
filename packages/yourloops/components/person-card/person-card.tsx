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

import React, { type FC, type PropsWithChildren, type ReactNode } from 'react'
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

interface PersonCardProps extends PropsWithChildren {
  avatar: ReactNode
  name: string
  action?: ReactNode
  dataTestId: string
  nameDataTestId?: string
  isNameItalic?: boolean
}

interface PersonCardLineProps {
  label: string
  value: ReactNode
  valueDataTestId?: string
}

export const PersonCard: FC<PersonCardProps> = (props) => {
  const { avatar, name, action, dataTestId, nameDataTestId, isNameItalic, children } = props

  return (
    <Card
      elevation={1}
      sx={{ borderRadius: '28px', pb: 1 }}
      data-testid={dataTestId}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2, py: 1.5, bgcolor: 'var(--primary-color-background)' }}>
        {avatar}
        <Typography
          variant="body1"
          fontWeight="bold"
          sx={{ flexGrow: 1, minWidth: 0, overflowWrap: 'anywhere', fontStyle: isNameItalic ? 'italic' : undefined }}
          data-testid={nameDataTestId}
        >
          {name}
        </Typography>
        {action}
      </Box>
      {children}
    </Card>
  )
}

export const PersonCardLine: FC<PersonCardLineProps> = ({ label, value, valueDataTestId }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, px: 2, py: 1 }}>
    <Typography variant="body1">{label}</Typography>
    <Typography
      variant="body1"
      sx={{ minWidth: 0, textAlign: 'right', fontWeight: 'bold', overflowWrap: 'break-word', pr: 1 }}
      data-testid={valueDataTestId}
    >
      {value}
    </Typography>
  </Box>
)
