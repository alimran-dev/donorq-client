import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/public-layout';
import { AppLayout } from '@/components/layout/app-layout';
import { RequireAdmin, RequireAuth } from '@/components/layout/require-auth';
import { Logo } from '@/components/layout/logo';
import { Spinner } from '@/components/ui/spinner';

const LandingPage = lazy(() => import('@/pages/public/landing'));
const DonorsPage = lazy(() => import('@/pages/public/donors'));
const DonorDetailPage = lazy(() => import('@/pages/public/donor-detail'));
const RequestsPage = lazy(() => import('@/pages/public/requests'));
const RequestDetailPage = lazy(() => import('@/pages/public/request-detail'));
const LoginPage = lazy(() => import('@/pages/auth/login'));
const RegisterPage = lazy(() => import('@/pages/auth/register'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/forgot-password'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/reset-password'));
const DashboardPage = lazy(() => import('@/pages/dashboard/dashboard'));
const NewRequestPage = lazy(() => import('@/pages/requests/new'));
const EditRequestPage = lazy(() => import('@/pages/requests/edit'));
const MyRequestsPage = lazy(() => import('@/pages/requests/my-requests'));
const ProfilePage = lazy(() => import('@/pages/profile/profile'));
const NotificationsPage = lazy(() => import('@/pages/notifications/notifications'));
const DonorHomePage = lazy(() => import('@/pages/donor/donor-home'));
const DonorProfilePage = lazy(() => import('@/pages/donor/donor-profile'));
const DonorMatchingPage = lazy(() => import('@/pages/donor/donor-matching'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/admin-dashboard'));
const AdminUsersPage = lazy(() => import('@/pages/admin/admin-users'));
const AdminDonorsPage = lazy(() => import('@/pages/admin/admin-donors'));
const AdminRequestsPage = lazy(() => import('@/pages/admin/admin-requests'));
const NotFoundPage = lazy(() => import('@/pages/not-found'));

function RouteFallback() {
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="flex flex-col items-center gap-4">
        <Logo />
        <Spinner />
        <p className="text-sm text-muted">Loading…</p>
      </div>
    </div>
  );
}

export function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="donors" element={<DonorsPage />} />
          <Route path="donors/:donorId" element={<DonorDetailPage />} />
          <Route path="requests" element={<RequestsPage />} />
          <Route path="requests/:requestId" element={<RequestDetailPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="requests/new" element={<NewRequestPage />} />
            <Route path="my-requests" element={<MyRequestsPage />} />
            <Route path="my-requests/:id/edit" element={<EditRequestPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="donor" element={<DonorHomePage />} />
            <Route path="donor/profile" element={<DonorProfilePage />} />
            <Route path="donor/matching" element={<DonorMatchingPage />} />
          </Route>
        </Route>

        <Route element={<RequireAdmin />}>
          <Route element={<AppLayout />}>
            <Route path="admin" element={<AdminDashboardPage />} />
            <Route path="admin/users" element={<AdminUsersPage />} />
            <Route path="admin/donors" element={<AdminDonorsPage />} />
            <Route path="admin/requests" element={<AdminRequestsPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
