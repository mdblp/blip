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

import React, { type FC } from 'react'
import TableContainer from '@mui/material/TableContainer'
import Table from '@mui/material/Table'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TableCell from '@mui/material/TableCell'
import TableBody from '@mui/material/TableBody'
import Card from '@mui/material/Card'
import { useTranslation } from 'react-i18next'
import Typography from '@mui/material/Typography'
import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Box from '@mui/material/Box'
import {
  getTranslationKeyForDeviceChange,
  PARAMETER_STRING_MAX_WIDTH,
  sortDeviceChangeHistory
} from './utils/device.utils'
import { type DeviceHistory } from 'medical-domain'
import IconButton from '@mui/material/IconButton'
import { useTheme } from '@mui/material/styles'
import { formatDateWithMomentLongFormat, isEllipsisActive } from '../../lib/utils'
import classes from './device.css'
import Tooltip from '@mui/material/Tooltip'
import { ChangeValue } from './change-value'
import useMediaQuery from '@mui/material/useMediaQuery'

interface DevicesChangeHistoryProps {
  goToDailySpecificDate: (date: number) => void
  history: DeviceHistory[]
  timezone: string
}

export const DevicesChangeHistory: FC<DevicesChangeHistoryProps> = ({ history, goToDailySpecificDate, timezone }) => {
  const theme = useTheme()
  const { t } = useTranslation()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const onClickChangeDate = (date: number): void => {
    goToDailySpecificDate(date)
    window.scroll(0, 0)
  }

  sortDeviceChangeHistory(history)

  const mobileCellSx = isMobile ? { borderBottom: 'none', py: 1 } : undefined

  return (
    <Card variant="outlined" data-testid="device-history-table">
      <TableContainer>
        <Table sx={{ tableLayout: isMobile ? 'fixed' : undefined }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: isMobile ? '40%' : undefined }}>{t('device-history-title')}</TableCell>
              <TableCell align={isMobile ? 'right' : 'left'}>{t('Value')}</TableCell>
              {!isMobile && <TableCell align="right">{t('date')}</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {history?.map((devicesChange, historyCurrentIndex) => (
              <React.Fragment key={`${devicesChange.changeDate}-${historyCurrentIndex}`}>
                <TableRow sx={{ backgroundColor: 'var(--primary-color-background)' }} className="change-date-row">
                  <TableCell colSpan={isMobile ? 2 : 3} sx={{ py: isMobile ? 1 : undefined }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "end",
                        alignItems: "center",
                        gap: 1
                      }}>
                      <IconButton
                        size="small"
                        color="primary"
                        data-testid={`daily-button-link-${devicesChange.changeDate}`}
                        sx={{ padding: 0 }}
                        onClick={() => {
                          onClickChangeDate(new Date(devicesChange.changeDate).getTime())
                        }}
                      >
                        <OpenInNewIcon fontSize="small" />
                      </IconButton>
                      <Typography
                        variant="body2"
                        sx={{ color: theme.palette.primary.main }}
                      >
                        {formatDateWithMomentLongFormat(new Date(devicesChange.changeDate), 'llll', timezone)}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
                {devicesChange.devices?.map((device, index) => (
                  <TableRow
                    key={`${device.effectiveDate}-${index}`}
                    data-testid={`devices-group-${devicesChange.changeDate.substring(0, 10)}-${historyCurrentIndex}-rows-${index}`}
                    className={`${classes.parameterRow} parameter-change-row`}
                  >
                    <TableCell sx={mobileCellSx}>
                      <Tooltip title={isEllipsisActive(document.getElementById(`${device.name}-${index}`)) ? device.name : ''}>
                        <Typography
                          className={isMobile ? undefined : 'is-ellipsis'}
                          variant="body2"
                          id={`${device.name}-${index}`}
                          sx={{
                            maxWidth: isMobile ? '100%' : PARAMETER_STRING_MAX_WIDTH
                          }}
                        >
                          {t(`${getTranslationKeyForDeviceChange(device.name)}`)}
                        </Typography>
                      </Tooltip>
                    </TableCell>
                    <TableCell align={isMobile ? 'right' : 'left'} sx={mobileCellSx}>
                      <ChangeValue previousValue={device.previousValue} currentValue={device.value} withFormatting={false} isMobileLayout={isMobile} />
                    </TableCell>
                    {!isMobile &&
                      <TableCell align="right">
                        {formatDateWithMomentLongFormat(new Date(device.effectiveDate), 'llll', timezone)}
                      </TableCell>
                    }
                  </TableRow>
                ))}
              </React.Fragment>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  )
}
