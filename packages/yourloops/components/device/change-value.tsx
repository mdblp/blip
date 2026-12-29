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

import React, { FC } from 'react'
import Box from '@mui/material/Box'
import { formatNumberForLang } from '../../lib/language'
import TrendingFlatIcon from '@mui/icons-material/TrendingFlat'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'

interface ChangeValueProps {
  previousValue?: string
  currentValue: string
  withFormatting: boolean
  isMobileLayout?: boolean
}

export const ChangeValue: FC<ChangeValueProps> = (props) => {
  const { previousValue, currentValue, withFormatting, isMobileLayout } = props
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        ...(isMobile && {
          flexWrap: "wrap",
          whiteSpace: "nowrap"
        }),
        ...(isMobileLayout && {
          whiteSpace: "normal",
          justifyContent: "flex-end",
          overflowWrap: "break-word",
          "& > span": { minWidth: 0 }
        })
      }}>
      {previousValue &&
        <>
          <span>{withFormatting ? formatNumberForLang(previousValue) : previousValue}</span>
          <TrendingFlatIcon sx={{ marginInline: theme.spacing(1) }} />
        </>
      }
      <span>{withFormatting ? formatNumberForLang(currentValue) : currentValue}</span>
    </Box>
  )
}
