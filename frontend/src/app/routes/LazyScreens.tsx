import { preloadable } from '@shared/lib/preloadable';

export const DepartmentTasksPage = preloadable(() => import('@pages/DepartmentTasksPage'), 'staff');
export const CalendarPage = preloadable(() => import('@pages/CalendarPage'), 'staff');
export const AdminSectionScreen = preloadable(() => import('./AdminScreens'), 'moderator');
export const AdminHomePage = preloadable(async () => ({ default: (await import('./AdminScreens')).AdminHomePage }), 'moderator');
export const TeacherFormPage = preloadable(async () => ({ default: (await import('./AdminScreens')).TeacherFormPage }), 'moderator');
export const PostgraduateFormPage = preloadable(async () => ({ default: (await import('./AdminScreens')).PostgraduateFormPage }), 'moderator');
export const EditablePageFormPage = preloadable(async () => ({ default: (await import('./AdminScreens')).EditablePageFormPage }), 'moderator');

export const PublicationEditorPage = preloadable(async () => ({
  default: (await import('@pages/PublicationsPage/Management')).PublicationEditorPage,
}), 'moderator');
export const PublicationTagsPage = preloadable(async () => ({
  default: (await import('@pages/PublicationsPage/Management')).PublicationTagsPage,
}), 'moderator');
export const PublicationScholarPage = preloadable(async () => ({
  default: (await import('@pages/PublicationsPage/Management')).PublicationScholarPage,
}), 'moderator');

export const AuthLayout = preloadable(() => import('../layouts/AuthLayout'));
export const NotFoundPage = preloadable(() => import('@pages/NotFoundPage'));
export const PartnersPage = preloadable(() => import('@pages/PartnersPage'));
export const PublicationsPage = preloadable(() => import('@pages/PublicationsPage'));
export const PublicationDetailPage = preloadable(async () => ({
  default: (await import('@pages/PublicationsPage')).PublicationDetailPage,
}));
export const HistoryPage = preloadable(() => import('@pages/HistoryPage'));
export const ContactsPage = preloadable(() => import('@pages/ContactsPage'));
export const ContributorsPage = preloadable(() => import('@pages/ContributorsPage'));
export const PostgraduatePage = preloadable(() => import('@pages/PostgraduatePage'));
export const LoginPage = preloadable(() => import('@pages/LoginPage'));
export const PersonalPage = preloadable(() => import('@pages/PersonalPage'), 'staff');
export const NewsPage = preloadable(() => import('@pages/NewsPage'));
export const NewsDetailPage = preloadable(() => import('@pages/NewsDetailPage'));
export const AnnouncementsPage = preloadable(() => import('@pages/AnnouncementsPage'));
export const TeachersPage = preloadable(() => import('@pages/TeachersPage'));
export const TeacherDetailPage = preloadable(() => import('@pages/TeacherDetailPage'));
export const HelpersPage = preloadable(() => import('@pages/HelpersPage'));
export const ConferencesPage = preloadable(() => import('@pages/ConferencesPage'));
export const ConferenceDetailPage = preloadable(() => import('@pages/ConferenceDetailPage'));
export const AchievementsPage = preloadable(() => import('@pages/AchievementsPage'));
export const AchievementDetailPage = preloadable(() => import('@pages/AchievementDetailPage'));
export const EditablePagePage = preloadable(() => import('@pages/EditablePagePage'));
export const ExamSchedulePage = preloadable(() => import('@pages/ExamSchedulePage'));
export const ScheduleSummaryPage = preloadable(() => import('@pages/ScheduleSummaryPage'));
export const AdminLayout = preloadable(() => import('../layouts/AdminLayout'), 'moderator');
export const CorpLayout = preloadable(() => import('../layouts/CorpLayout'), 'staff');
export const UnknownSectionPage = preloadable(() => import('@pages/admin/UnknownSectionPage'), 'moderator');
