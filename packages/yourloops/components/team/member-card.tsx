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

import React, { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMemberRow } from './use-member-row'
import IconButton from '@mui/material/IconButton'
import Avatar from '@mui/material/Avatar'
import Card from '@mui/material/Card'
import Switch from '@mui/material/Switch'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import { HourglassEmptyRounded } from '@mui/icons-material'

import { type Team, type TeamMember } from '../../lib/team'
import PersonRemoveIcon from '../icons/mui/person-remove-icon'
import ConfirmDialog from '../dialogs/confirm-dialog'

export interface MemberCardProps {
  team: Team
  teamMember: TeamMember
  refreshParent: () => void
}

export const MemberCard: FC<MemberCardProps> = (props) => {
  const { teamMember, team, refreshParent } = props
  const {
    rowId, memberFullName, memberInitials, currentUserIsAdmin, currentUserIsPending, loggedInUserIsAdmin,
    adminToggleDisabled, removeMemberDisabled, userUpdateInProgress, switchRole, deleteMember
  } = useMemberRow({ team, teamMember, refreshParent })
  const { t } = useTranslation('yourloops')
  const [showConfirmRemoveDialog, setShowConfirmRemoveDialog] = useState(false)

  return (
    <>
      <Card
        elevation={1}
        sx={{ borderRadius: '28px', pb: 1 }}
        data-testid={`member-row-${rowId}`}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 2, py: 1.5, bgcolor: 'var(--primary-color-background)' }}>
          {currentUserIsPending
            ? <HourglassEmptyRounded titleAccess="pending-user-icon" aria-label={t('team-member-pending-status')} />
            : <Avatar sx={{ bgcolor: 'var(--dark-blue-main)' }}>{memberInitials}</Avatar>
          }
          <Typography
            variant="body1"
            fontWeight="bold"
            sx={{ flexGrow: 1, minWidth: 0, overflowWrap: 'anywhere', fontStyle: currentUserIsPending ? 'italic' : undefined }}
            data-testid={`${rowId}-member-full-name`}
          >
            {currentUserIsPending ? t('pending-name') : memberFullName}
          </Typography>
          {loggedInUserIsAdmin &&
            <IconButton
              color="inherit"
              data-testid="remove-member-button"
              disabled={removeMemberDisabled}
              aria-label={t('remove-member', { fullName: memberFullName })}
              onClick={() => {
                setShowConfirmRemoveDialog(true)
              }}
            >
              <PersonRemoveIcon />
            </IconButton>
          }
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, px: 2, py: 1 }}>
          <Typography variant="body1">{t('email')}</Typography>
          <Typography variant="body1" sx={{ minWidth: 0, textAlign: 'right', fontWeight: 'bold', overflowWrap: 'break-word', pr: '9px' }}
                      data-testid={`${rowId}-member-email`}>{teamMember.email}</Typography>
        </Box>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, px: 2 }}
          data-testid={`${rowId}-checkbox`}
        >
          <Typography variant="body1">{t('admin')}</Typography>
          <Switch
            slotProps={{ input: { 'aria-label': `${t('admin')}: ${memberFullName ?? teamMember.email}` } }}
            disabled={adminToggleDisabled}
            data-testid="members-row-checkbox"
            checked={currentUserIsAdmin}
            onChange={switchRole}
          />
        </Box>
      </Card>
      {showConfirmRemoveDialog &&
        <ConfirmDialog
          open={showConfirmRemoveDialog}
          title={t('remove-member-from-team')}
          label={t('remove-member-confirm', { fullName: memberFullName, teamName: team.name })}
          inProgress={userUpdateInProgress}
          onClose={() => {
            setShowConfirmRemoveDialog(false)
          }}
          onConfirm={deleteMember}
        />
      }
    </>
  )
}

export default MemberCard
