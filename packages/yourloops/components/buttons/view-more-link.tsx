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

import React, { FC, useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { NavigationType, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { Link } from '@mui/material'
import { AppUserRoute } from '../../models/enums/routes.enum'
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight'
import { makeStyles } from 'tss-react/mui'

interface ViewMoreLinkProps {
  dataTestId: string,
  targetRoute: AppUserRoute | string
}

export const linkStyle = makeStyles()(() => {
  return {
    links: {
      display: 'flex',
      alignItems: 'center',
      gap: 0.5,
      color: 'var(--text-color-primary)'
    }
  }
})

export const SCROLL_TO_TOP_STATE_KEY = 'scrollToTop'
const SCROLL_Y_STATE_KEY = 'scrollY'

/**
 * Opens a page reached through a ViewMoreLink or a patient tab at its top: the window keeps the previous page's scroll
 * position otherwise. Going back to a page left through a ViewMoreLink restores its scroll position instead.
 * It runs as a layout effect, after the page is in the DOM and before the browser paints, so the previous page never
 * visibly jumps first.
 */
export const useScrollAfterNavigation = (): void => {
  const location = useLocation()
  const navigationType = useNavigationType()
  const state = location.state as Record<string, unknown> | null
  const savedScrollY = state?.[SCROLL_Y_STATE_KEY]
  const shouldScrollToTop = state?.[SCROLL_TO_TOP_STATE_KEY] === true

  useLayoutEffect(() => {
    if (false && navigationType === NavigationType.Pop && typeof savedScrollY === 'number') {
      window.scrollTo(0, savedScrollY)
    } else if (shouldScrollToTop) {
      window.scrollTo(0, 0)
    }
  }, [location.key, navigationType, savedScrollY, shouldScrollToTop])
}

export const ViewMoreLink: FC<ViewMoreLinkProps> = (props) => {
  const { dataTestId, targetRoute } = props
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { classes } = linkStyle()

  // The scroll itself happens once the section is rendered, see useScrollAfterNavigation
  const onClick = (): void => {
    // Saved in the overview's own history entry, so going back to it restores it
    navigate(location, { replace: true, state: { ...(location.state as object | null), [SCROLL_Y_STATE_KEY]: window.scrollY } })
    navigate(targetRoute, { state: { [SCROLL_TO_TOP_STATE_KEY]: true } })
  }

  return (

    <Link
      className={classes.links}
      component="button"
      onClick={onClick}
      underline="none"
      data-testid={dataTestId}
    >
      {t('view-more')}
      <KeyboardArrowRightIcon fontSize="small" />
    </Link>
  )
}
