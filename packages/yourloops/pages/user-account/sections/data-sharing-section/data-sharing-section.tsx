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
import CardHeader from '@mui/material/CardHeader'
import { useTranslation } from 'react-i18next'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { useAuth } from '../../../../lib/auth'
import SpinningLoader from '../../../../components/loaders/spinning-loader'
import { RemoteMonitoringTools } from './remote-monitoring-tools'
import { useDataSharingHook } from './data-sharing.hook'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'

export const DataSharingSection: FC = () => {
  const { t } = useTranslation()
  const { user } = useAuth()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const userId = user.id

  const { consents, refreshInProgress, fetchExternalConsents } = useDataSharingHook()

  return (
    <>
      <CardHeader
        title={t('data-sharing')}
        sx={isMobile ? { px: 2, pt: 0, pb: 1 } : undefined}
        data-testid="data-sharing-title"
      />

      <CardContent sx={isMobile ? { px: 2, py: 0 } : undefined}>
        <Typography variant="h6" sx={{ marginBottom: isMobile ? 1 : 2 }}>{t('remote-monitoring-tools')}</Typography>

        {refreshInProgress
          ? <SpinningLoader className="centered-spinning-loader" />
          : <RemoteMonitoringTools
            consents={consents}
            patientId={userId}
            refresh={fetchExternalConsents}
          />
        }
      </CardContent>
    </>
  )
}
