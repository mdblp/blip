/*
 * Copyright (c) 2022-2025, Diabeloop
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

import React, { forwardRef, type FunctionComponent, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import styles from './stat-tooltip.css'
import Tooltip, { tooltipClasses, type TooltipProps } from '@mui/material/Tooltip'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import IconButton from '@mui/material/IconButton'
import InfoIcon from '../../stats/assets/info-outline-24-px.svg'
import { useTranslation } from 'react-i18next'
import { styled } from '@mui/material'

interface StatTooltipProps {
  annotations: string[],
  trackHoverFunc?: () => void,
}

// forwardRef passes the ref from ClickAwayListener down to the Tooltip (React 18 drops it otherwise).
// It can be removed with React 19, where ref is a normal prop.
const StyledTooltip = styled(forwardRef<HTMLElement, TooltipProps>(function TooltipWithRef({ className, ...props }, ref) {
  return <Tooltip {...props} ref={ref} classes={{ popper: className }} />
}))(() => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: 'white',
    color: 'var(--stat--default)',
    fontSize: '12px',
    lineHeight: '20px',
    borderRadius: '24px',
    boxShadow: '4px 4px 20px -5px rgba(2, 57, 79, 0.12)',
    margin: '8px'
  }
}))

export const StatTooltip: FunctionComponent<StatTooltipProps> = (props) => {
  const { annotations, trackHoverFunc } = props
  const { t } = useTranslation('main')

  const [open, setOpen] = useState(false)

  const imageAlt = t('img-alt-hover-for-more-info')

  const openTooltip = (): void => {
    if (!open && trackHoverFunc) {
      trackHoverFunc()
    }
    setOpen(true)
  }

  const closeTooltip = (): void => {
    setOpen(false)
  }

  // Opens on hover, or on tap on touch screens (MUI only opens on a long press), and closes on a tap elsewhere
  return (
    <ClickAwayListener onClickAway={closeTooltip}>
      <StyledTooltip
        open={open}
        disableFocusListener
        disableTouchListener
        placement="top"
        onOpen={openTooltip}
        onClose={closeTooltip}
        title={
          <div data-testid="stat-tooltip-content" className={styles.container}>
            {annotations.map((message, index) =>
              <div key={`message-${index}`}>
                <ReactMarkdown className={styles.message}>
                  {message}
                </ReactMarkdown>
                {index !== annotations.length - 1 &&
                  <div
                    key={`divider-${index}`}
                    className={styles.divider}
                  />
                }
              </div>
            )}
          </div>
        }
      >
        <IconButton
          className={styles.tooltipIcon}
          onClick={openTooltip}
          disableRipple
          // Sized and aligned like the text around it
          sx={{ p: 0, fontSize: 'inherit', verticalAlign: 'baseline' }}
        >
          <img
            data-testid="info-icon"
            src={InfoIcon}
            alt={imageAlt}
          />
        </IconButton>
      </StyledTooltip>
    </ClickAwayListener>
  )
}
