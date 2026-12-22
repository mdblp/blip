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

import { mockAuth0Hook } from '../../../mock/auth0.hook.mock'
import { mockNotificationAPI } from '../../../mock/notification.api.mock'
import { mockDirectShareApi } from '../../../mock/direct-share.api.mock'
import { mockTeamAPI, myThirdTeamId } from '../../../mock/team.api.mock'
import { mockUserApi } from '../../../mock/user.api.mock'
import { mockPatientApiForHcp } from '../../../mock/patient.api.mock'
import { mockDataAPI } from '../../../mock/data.api.mock'
import { renderPage } from '../../../utils/render'
import { patient1Id, patient1Info } from '../../../data/patient.api.data'
import PatientApi from '../../../../../lib/patient/patient.api'
import { UserInviteStatus } from '../../../../../lib/team/models/enums/user-invite-status.enum'
import { AppUserRoute } from '../../../../../models/enums/routes.enum'
import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockDblCommunicationApi } from '../../../mock/dbl-communication.api'
import { mockLeadCliniciansApi } from '../../../mock/clinicians.api.mock'
import { mockErrorApi } from '../../../mock/error.api.mock'
import { mockAnalyticsApi } from '../../../mock/analytics.api.mock'
import { checkHCPAndCaregiverHeaderPatientViewMobile } from '../../../assert/header-mobile.assert'
import { testPatientInformationMobileForHcp } from '../../../use-cases/patient-information-mobile'
import { testAlertsSectionMobile, testRangeSectionMobile } from '../../../use-cases/patient-range-alerts-mobile'
import { testLeadCliniciansMobile } from '../../../use-cases/lead-clinicians-mobile'
import { mockMobileScreen } from '../../../mock/mobile-screen.mock'
import {
  testClickViewMoreAlerts,
  testClickViewMoreInformation,
  testClickViewMoreLeadClinicians,
  testClickViewMoreRange,
  testPatientProfileSectionsOverviewVisibleHCP
} from '../../../use-cases/patient-profile-sections-overview'

describe('Patient profile view for HCP', () => {
  beforeEach(() => {
    mockAuth0Hook()
    mockNotificationAPI()
    mockDirectShareApi()
    mockTeamAPI()
    mockUserApi().mockUserDataFetch({ firstName, lastName })
    mockPatientApiForHcp()
    mockDataAPI()
    mockDblCommunicationApi()
    mockLeadCliniciansApi()
    mockErrorApi()
    mockAnalyticsApi()
    mockMobileScreen()
  })

  const firstName = 'HCP firstName'
  const lastName = 'HCP lastName'

  const patientProfileRoute = `/teams/${myThirdTeamId}/patients/${patient1Id}${AppUserRoute.PatientProfile}`

  /**
   * @see https://github.com/testing-library/react-testing-library/issues/651
   * @description SVGElement.getBBOx is not implemented in JSDOM yet.
   */
  Object.defineProperty(globalThis.SVGElement.prototype, 'getBBox', {
    writable: true,
    value: jest.fn().mockReturnValue({
      x: 0,
      y: 0
    })
  });

  const renderPatientProfileSectionsOverviewPage = async (route: string) => {
    await act(async () => {
      renderPage(route)
    })
  }

  describe('Patient profile sections overview for HCP in mobile version', () => {
    it('should render correct layout', async () => {
      await renderPatientProfileSectionsOverviewPage(patientProfileRoute)

      await checkHCPAndCaregiverHeaderPatientViewMobile(`${lastName} ${firstName}`, 'Groby Patient1')
    })

    it('should render the sections overview in mobile version', async () => {
      await renderPatientProfileSectionsOverviewPage(patientProfileRoute)
      await screen.findByTestId('patient-profile-overview-section-information')
      testPatientProfileSectionsOverviewVisibleHCP()
    })

    it('should show -- for a missing number and N/A for a missing text, in the overview and the information section', async () => {
      const patientWithoutMeasures = {
        ...patient1Info,
        invitationStatus: UserInviteStatus.Accepted,
        profile: { ...patient1Info.profile, birthdate: undefined, weight: undefined, height: undefined },
        settings: { ...patient1Info.settings, a1c: undefined }
      }
      jest.spyOn(PatientApi, 'getPatientsForHcp').mockResolvedValue([patientWithoutMeasures])
      await renderPatientProfileSectionsOverviewPage(patientProfileRoute)
      const informationCard = within(await screen.findByTestId('patient-profile-overview-section-information'))

      expect(informationCard.getByText('Age').closest('li')).toHaveTextContent(/^Age--$/)
      expect(informationCard.getByText('Weight').closest('li')).toHaveTextContent(/^Weight--$/)
      expect(informationCard.getByText('Height').closest('li')).toHaveTextContent(/^Height--$/)
      // patient1 has no medical data, so no equipment date
      expect(informationCard.getByText('Equipment date').closest('li')).toHaveTextContent(/^Equipment dateN\/A$/)

      await userEvent.click(informationCard.getByText('View more'))
      const informationSection = within(await screen.findByTestId('patient-information-card'))
      expect(informationSection.getByTestId('weight-value')).toHaveTextContent(/^--$/)
      expect(informationSection.getByTestId('height-value')).toHaveTextContent(/^--$/)
      expect(informationSection.getByTestId('hba1c-value')).toHaveTextContent(/^--$/)
      expect(informationSection.getByTestId('date-of-birth-value')).toHaveTextContent(/^N\/A$/)
    })

    it('should render the information section in mobile version', async () => {
      await renderPatientProfileSectionsOverviewPage(patientProfileRoute)

      await screen.findByTestId('patient-profile-overview-section-information')

      await testPatientInformationMobileForHcp()
    })

    it('should render the lead clinicians section in mobile version', async () => {
      await renderPatientProfileSectionsOverviewPage(patientProfileRoute)

      await screen.findByTestId('patient-profile-overview-section-lead-clinicians')

      await testLeadCliniciansMobile()
    })

    it('should render the range section in mobile version', async () => {
      await renderPatientProfileSectionsOverviewPage(patientProfileRoute)

      await screen.findByTestId('patient-profile-overview-section-range')

      await testRangeSectionMobile()
    })

    it('should render the monitoring alerts section in mobile version', async () => {
      await renderPatientProfileSectionsOverviewPage(patientProfileRoute)

      await screen.findByTestId('patient-profile-overview-section-alerts')

      await testAlertsSectionMobile()
    })

    it('should be able to access the pages linked by the cards', async () => {
      await renderPatientProfileSectionsOverviewPage(patientProfileRoute)

      await screen.findByTestId('patient-profile-overview-section-information')

      await testClickViewMoreInformation()
      await testClickViewMoreLeadClinicians()
      await testClickViewMoreRange()
      await testClickViewMoreAlerts()
    })

    it('should open a section at the top of the page when the overview is scrolled', async () => {
      // Scrolling before the section is rendered would make the overview visibly jump to the top first
      const sectionShownAtScroll: boolean[] = []
      const scrollToSpy = jest.spyOn(window, 'scrollTo').mockImplementation(() => {
        sectionShownAtScroll.push(screen.queryByText('Monitoring alerts') !== null)
      })
      await renderPatientProfileSectionsOverviewPage(patientProfileRoute)

      const alertsCard = within(await screen.findByTestId('patient-profile-overview-section-alerts'))
      await userEvent.click(alertsCard.getByText('View more'))

      expect(await screen.findByText('Monitoring alerts')).toBeInTheDocument()
      expect(scrollToSpy).toHaveBeenCalledWith(0, 0)
      expect(sectionShownAtScroll).toEqual([true])
      scrollToSpy.mockRestore()
    })

  })

})
