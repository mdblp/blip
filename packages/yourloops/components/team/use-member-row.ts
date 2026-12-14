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

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { type Team, type TeamMember, useTeam } from '../../lib/team'
import { useAuth } from '../../lib/auth'
import { errorTextFromException } from '../../lib/utils'
import { useAlert } from '../utils/snackbar'
import TeamUtils from '../../lib/team/team.util'
import { UserInviteStatus } from '../../lib/team/models/enums/user-invite-status.enum'
import { TeamMemberRole } from '../../lib/team/models/enums/team-member-role.enum'
import { logError } from '../../utils/error.util'
import { getInitials } from '../../lib/auth/user.util'

interface UseMemberRowProps {
  team: Team
  teamMember: TeamMember
  refreshParent: () => void
}

export function useMemberRow({ team, teamMember, refreshParent }: UseMemberRowProps) {
  const rowId = teamMember.userId.replaceAll('@', '_')
  const teamHook = useTeam()
  const authContext = useAuth()
  const alert = useAlert()
  const { t } = useTranslation('yourloops')
  const [userUpdateInProgress, setUserUpdateInProgress] = useState<boolean>(false)
  const currentUserId = teamMember.userId
  const loggedInUserId = authContext.user?.id
  const loggedInUserIsAdmin = TeamUtils.isUserAdministrator(team, loggedInUserId)
  const currentUserIsAdmin = TeamUtils.isUserAdministrator(team, currentUserId)
  const currentUserIsPending = teamMember.status === UserInviteStatus.Pending
  const adminToggleDisabled = !loggedInUserIsAdmin || currentUserIsPending ||
    (loggedInUserId === currentUserId && TeamUtils.isUserTheOnlyAdministrator(team, loggedInUserId)) ||
    userUpdateInProgress
  const removeMemberDisabled = !loggedInUserIsAdmin || userUpdateInProgress || loggedInUserId === currentUserId

  const memberFullName = teamMember.profile?.fullName
  const memberInitials = getInitials(memberFullName)

  const switchRole = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const isAdmin = event.target.checked
    setUserUpdateInProgress(true)

    try {
      await teamHook.changeMemberRole(teamMember, isAdmin ? TeamMemberRole.admin : TeamMemberRole.member, team.id)
    } catch (reason: unknown) {
      const errorMessage = errorTextFromException(reason)
      logError(errorMessage, 'update-member-role')

      alert.error(t('team-page-failed-update-role', { errorMessage }))
    } finally {
      setUserUpdateInProgress(false)
    }
    refreshParent()
  }

  const deleteMember = async (): Promise<void> => {
    setUserUpdateInProgress(true)
    try {
      await teamHook.removeMember(teamMember, team.id)
      alert.success(t('remove-member-success'))
    } catch (reason: unknown) {
      const errorMessage = errorTextFromException(reason)
      logError(errorMessage, 'remove-member')

      alert.error(t('remove-member-failed'))
    } finally {
      setUserUpdateInProgress(false)
    }
    refreshParent()
  }

  return {
    rowId,
    memberFullName,
    memberInitials,
    currentUserIsAdmin,
    currentUserIsPending,
    loggedInUserIsAdmin,
    adminToggleDisabled,
    removeMemberDisabled,
    userUpdateInProgress,
    switchRole,
    deleteMember
  }
}
