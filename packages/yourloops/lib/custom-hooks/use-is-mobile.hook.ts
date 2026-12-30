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

import useMediaQuery from '@mui/material/useMediaQuery'
import { useTheme } from '@mui/material/styles'

// A phone turned to landscape: its height is below the mobile breakpoint.
// The touch screen check keeps a short desktop window out of it.
const getPhoneLandscapeQuery = (maxSizePx: number): string => {
  return `(orientation: landscape) and (max-height: ${maxSizePx}px) and (pointer: coarse)`
}

// Same value as theme.breakpoints.down('sm')
const getMobileMaxSizePx = (smBreakpointPx: number): number => smBreakpointPx - 0.05

// True on a phone, whatever its orientation, so the mobile layout stays in place when the phone is turned
// noSsr: get the right value on first render, e.g. the initial daily date depends on it
export const useIsMobile = (): boolean => {
  const theme = useTheme()
  const maxSizePx = getMobileMaxSizePx(theme.breakpoints.values.sm)
  return useMediaQuery(`(max-width: ${maxSizePx}px), ${getPhoneLandscapeQuery(maxSizePx)}`, { noSsr: true })
}

export const useIsPhoneLandscape = (): boolean => {
  const theme = useTheme()
  return useMediaQuery(getPhoneLandscapeQuery(getMobileMaxSizePx(theme.breakpoints.values.sm)), { noSsr: true })
}
