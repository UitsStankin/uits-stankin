import { lazy } from 'react';

export const DepartmentTasksPage = lazy(() => import('@pages/DepartmentTasksPage'));
export const CalendarPage = lazy(() => import('@pages/CalendarPage'));
export const AdminSectionScreen = lazy(() => import('./AdminScreens'));
export const AdminHomePage = lazy(async () => ({ default: (await import('./AdminScreens')).AdminHomePage }));
export const TeacherFormPage = lazy(async () => ({ default: (await import('./AdminScreens')).TeacherFormPage }));
export const PostgraduateFormPage = lazy(async () => ({ default: (await import('./AdminScreens')).PostgraduateFormPage }));
export const EditablePageFormPage = lazy(async () => ({ default: (await import('./AdminScreens')).EditablePageFormPage }));

export const PublicationEditorPage = lazy(async () => ({
  default: (await import('@pages/PublicationsPage/Management')).PublicationEditorPage,
}));
export const PublicationTagsPage = lazy(async () => ({
  default: (await import('@pages/PublicationsPage/Management')).PublicationTagsPage,
}));
export const PublicationScholarPage = lazy(async () => ({
  default: (await import('@pages/PublicationsPage/Management')).PublicationScholarPage,
}));

export const AuthLayout = lazy(() => import('../layouts/AuthLayout'));
export const NotFoundPage = lazy(() => import('@pages/NotFoundPage'));
export const PartnersPage = lazy(() => import('@pages/PartnersPage'));
export const PublicationsPage = lazy(() => import('@pages/PublicationsPage'));
export const PublicationDetailPage = lazy(async () => ({
  default: (await import('@pages/PublicationsPage')).PublicationDetailPage,
}));
export const HistoryPage = lazy(() => import('@pages/HistoryPage'));
export const ContactsPage = lazy(() => import('@pages/ContactsPage'));
export const ContributorsPage = lazy(() => import('@pages/ContributorsPage'));
export const PostgraduatePage = lazy(() => import('@pages/PostgraduatePage'));
export const LoginPage = lazy(() => import('@pages/LoginPage'));
export const PersonalPage = lazy(() => import('@pages/PersonalPage'));
export const NewsPage = lazy(() => import('@pages/NewsPage'));
export const NewsDetailPage = lazy(() => import('@pages/NewsDetailPage'));
export const AnnouncementsPage = lazy(() => import('@pages/AnnouncementsPage'));
export const TeachersPage = lazy(() => import('@pages/TeachersPage'));
export const TeacherDetailPage = lazy(() => import('@pages/TeacherDetailPage'));
export const HelpersPage = lazy(() => import('@pages/HelpersPage'));
export const ConferencesPage = lazy(() => import('@pages/ConferencesPage'));
export const ConferenceDetailPage = lazy(() => import('@pages/ConferenceDetailPage'));
export const AchievementsPage = lazy(() => import('@pages/AchievementsPage'));
export const AchievementDetailPage = lazy(() => import('@pages/AchievementDetailPage'));
export const EditablePagePage = lazy(() => import('@pages/EditablePagePage'));
export const ExamSchedulePage = lazy(() => import('@pages/ExamSchedulePage'));
export const ScheduleSummaryPage = lazy(() => import('@pages/ScheduleSummaryPage'));
export const AdminLayout = lazy(() => import('../layouts/AdminLayout'));
export const CorpLayout = lazy(() => import('../layouts/CorpLayout'));
export const UnknownSectionPage = lazy(() => import('@pages/admin/UnknownSectionPage'));
