import { achievementListQuery, teacherAchievementsQuery } from '@entities/achievement';
import { conferenceListQuery } from '@entities/conference';
import { editablePageQuery } from '@entities/editable-page';
import { helpersListQuery } from '@entities/helper';
import { newsItemQuery, newsListQuery } from '@entities/news';
import { postgraduatesListQuery } from '@entities/postgraduate';
import { authorsQuery, publicationQuery, publicationsQuery, tagsQuery } from '@entities/publication';
import {
  examFilesQuery,
  examsSummaryQuery,
  scheduleSummaryQuery,
  teacherExamsQuery,
  teacherScheduleQuery,
} from '@entities/schedule';
import { teacherQuery, teachersListQuery } from '@entities/teacher';
import { homeFeedQueries } from '@pages/HomePage/model/homeFeedQueries';
import { catalogFilters } from '@pages/PublicationsPage/model/catalogFilters';
import {
  ACHIEVEMENTS_ROUTE,
  ANNOUNCEMENTS_ROUTE,
  CONFERENCES_ROUTE,
  EXAM_SCHEDULE_ROUTE,
  HELPERS_ROUTE,
  HOME_ROUTE,
  NEWS_ROUTE,
  POSTGRADUATE_ROUTE,
  PUBLICATIONS_ROUTE,
  publicationRoute,
  SCHEDULE_SUMMARY_ROUTE,
  TEACHERS_ROUTE,
} from '@shared/config/routes';
import { PAGE_PARAM, parsePage } from '@shared/lib';

import { EDITABLE_PAGES } from './editablePages';
import type { WarmScreen } from './warmQueries';

const pageOf = (search: URLSearchParams) => ({ page: parsePage(search.get(PAGE_PARAM)) - 1 });

export const PUBLIC_QUERIES: Readonly<Record<string, WarmScreen>> = {
  [HOME_ROUTE]: (client) => {
    void client.prefetchQuery(homeFeedQueries.news);
    void client.prefetchQuery(homeFeedQueries.announcements);
    void client.prefetchQuery(editablePageQuery('home-before'));
    void client.prefetchQuery(editablePageQuery('home-after'));
  },
  [NEWS_ROUTE]: (client, { search }) =>
    void client.prefetchQuery(newsListQuery({ ...pageOf(search), postType: 'news' })),
  [ANNOUNCEMENTS_ROUTE]: (client, { search }) =>
    void client.prefetchQuery(newsListQuery({ ...pageOf(search), postType: 'announcements' })),
  [`${NEWS_ROUTE}/:id`]: (client, { id }) => void client.prefetchQuery(newsItemQuery(id)),
  [TEACHERS_ROUTE]: (client, { search }) => void client.prefetchQuery(teachersListQuery(pageOf(search))),
  [`${TEACHERS_ROUTE}/:id`]: (client, { id }) => {
    void client.prefetchQuery(teacherQuery(id));
    void client.prefetchQuery(teacherScheduleQuery(id));
    void client.prefetchQuery(teacherExamsQuery(id));
    void client.prefetchQuery(teacherAchievementsQuery(id));
  },
  [HELPERS_ROUTE]: (client, { search }) => void client.prefetchQuery(helpersListQuery(pageOf(search))),
  [CONFERENCES_ROUTE]: (client, { search }) =>
    void client.prefetchQuery(conferenceListQuery(pageOf(search))),
  [ACHIEVEMENTS_ROUTE]: (client, { search }) =>
    void client.prefetchQuery(achievementListQuery(pageOf(search))),
  [POSTGRADUATE_ROUTE]: (client, { search }) => {
    void client.prefetchQuery(editablePageQuery('scientific-activity-postgraduate'));
    void client.prefetchQuery(postgraduatesListQuery(pageOf(search)));
  },
  [SCHEDULE_SUMMARY_ROUTE]: (client) => void client.prefetchQuery(scheduleSummaryQuery()),
  [EXAM_SCHEDULE_ROUTE]: (client) => {
    void client.prefetchQuery(examsSummaryQuery(''));
    void client.prefetchQuery(examFilesQuery());
  },
  [PUBLICATIONS_ROUTE]: (client, { search }) => {
    void client.prefetchQuery(publicationsQuery({ ...pageOf(search), ...catalogFilters(search) }));
    void client.prefetchQuery(authorsQuery);
    void client.prefetchQuery(tagsQuery);
  },
  [publicationRoute(':id')]: (client, { id }) => void client.prefetchQuery(publicationQuery(id)),
  '/about/contacts': (client) => void client.prefetchQuery(editablePageQuery('contacts')),
  ...Object.fromEntries(
    EDITABLE_PAGES.map(({ path, slug }): [string, WarmScreen] => [
      path,
      (client) => void client.prefetchQuery(editablePageQuery(slug)),
    ]),
  ),
};
