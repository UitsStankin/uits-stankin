import { tasksQuery } from '@entities/department-task';
import { editablePageQuery } from '@entities/editable-page';
import { eventsQuery } from '@entities/event';
import { authorsQuery, publicationsQuery, tagsQuery } from '@entities/publication';
import { staffDirectoryQuery } from '@entities/user';
import { achievementsAdminQuery } from '@pages/admin/AchievementsPage/model/useAchievementsAdmin';
import { conferencesAdminQuery } from '@pages/admin/ConferencesPage/model/useConferencesAdmin';
import { editablePagesAdminQuery } from '@pages/admin/EditablePagesPage/model/useEditablePagesAdmin';
import { helpersAdminQuery } from '@pages/admin/HelpersPage/model/useHelpersAdmin';
import { newsAdminQuery } from '@pages/admin/NewsPage/model/useNewsAdmin';
import { postgraduatesAdminQuery } from '@pages/admin/PostgraduatesPage/model/usePostgraduatesAdmin';
import { subjectsAdminQuery } from '@pages/admin/SubjectsPage/model/useSubjectsAdmin';
import { teachersAdminQuery } from '@pages/admin/TeachersPage/model/useTeachersAdmin';
import { usersAdminQuery } from '@pages/admin/UsersPage/model/useUsersAdmin';
import { eventRange, initialView, startOfDay } from '@pages/CalendarPage/lib/calendarNavigation';
import { catalogFilters } from '@pages/PublicationsPage/model/catalogFilters';
import {
  ADMIN_ACHIEVEMENTS_ROUTE,
  ADMIN_CONFERENCES_ROUTE,
  ADMIN_HELPERS_ROUTE,
  ADMIN_NEWS_ROUTE,
  ADMIN_PAGES_ROUTE,
  ADMIN_POSTGRADUATES_ROUTE,
  ADMIN_PUBLICATIONS_ROUTE,
  ADMIN_SUBJECTS_ROUTE,
  ADMIN_TEACHERS_ROUTE,
  ADMIN_USERS_ROUTE,
  CALENDAR_ROUTE,
  CORP_LINKS_ROUTE,
  CORP_TASKS_ROUTE,
  PUBLICATION_MANAGE_ROUTE,
} from '@shared/config/routes';
import { PAGE_PARAM, parsePage } from '@shared/lib';

import type { WarmScreen } from './warmQueries';

const warmPublications: WarmScreen = (client, { search }) => {
  const page = parsePage(search.get(PAGE_PARAM)) - 1;

  void client.prefetchQuery(publicationsQuery({ page, ...catalogFilters(search) }));
  void client.prefetchQuery(authorsQuery);
  void client.prefetchQuery(tagsQuery);
};

export const STAFF_QUERIES: Readonly<Record<string, WarmScreen>> = {
  [ADMIN_NEWS_ROUTE]: (client, { search }) => void client.prefetchQuery(newsAdminQuery(search)),
  [ADMIN_CONFERENCES_ROUTE]: (client, { search }) =>
    void client.prefetchQuery(conferencesAdminQuery(search)),
  [ADMIN_ACHIEVEMENTS_ROUTE]: (client, { search }) =>
    void client.prefetchQuery(achievementsAdminQuery(search)),
  [ADMIN_PUBLICATIONS_ROUTE]: warmPublications,
  [PUBLICATION_MANAGE_ROUTE]: warmPublications,
  [ADMIN_TEACHERS_ROUTE]: (client, { search }) => void client.prefetchQuery(teachersAdminQuery(search)),
  [ADMIN_HELPERS_ROUTE]: (client, { search }) => void client.prefetchQuery(helpersAdminQuery(search)),
  [ADMIN_POSTGRADUATES_ROUTE]: (client, { search }) =>
    void client.prefetchQuery(postgraduatesAdminQuery(search)),
  [ADMIN_SUBJECTS_ROUTE]: (client, { search }) => void client.prefetchQuery(subjectsAdminQuery(search)),
  [ADMIN_PAGES_ROUTE]: (client, { search }) =>
    void client.prefetchQuery(editablePagesAdminQuery(search)),
  [ADMIN_USERS_ROUTE]: (client, { search }) => void client.prefetchQuery(usersAdminQuery(search)),
  [CORP_LINKS_ROUTE]: (client) => void client.prefetchQuery(editablePageQuery('staff-links')),
  [CORP_TASKS_ROUTE]: (client) => {
    void client.prefetchQuery(tasksQuery({}, 1));
    void client.prefetchQuery(staffDirectoryQuery);
  },
  [CALENDAR_ROUTE]: (client) =>
    void client.prefetchQuery(eventsQuery(eventRange(initialView(), startOfDay(new Date())))),
};
