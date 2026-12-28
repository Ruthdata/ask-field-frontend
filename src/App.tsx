import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Homepage from "./pages/landing/Homepage";
import HomeLayout from "./layouts/HomeLayout";
import PublicRoute from "./routes/PublicRoute";
import ProtectedRoute from "./routes/ProtectedRoute";
import NotFound from "./pages/error/NotFound";
import RouteSEO from "./components/SEO/RouteSEO";
import { AnalyticsRoutes, ConsentBanner } from "./components/analytics/Analytics";
import ScrollToTop from "./components/ScrollToTop";
import IdleSignOut from "./components/IdleSignOut";
import RedirectWithQuery from "./routes/RedirectWithQuery";

// Pages load when they're first opened, so a participant on mobile data doesn't download the researcher
// dashboard and the study planner just to see the homepage. The homepage and the guards load straight away.
const Waitlist = lazy(() => import("./pages/landing/Waitlist"));
const ParticipantDashboardLayout = lazy(() => import("./layouts/ParticipantDashboardLayout"));
const ParticipantHome = lazy(() => import("./pages/participate/studies/Home"));
const StudiesList = lazy(() => import("./pages/participate/studies/StudiesList"));
const ParticipantStudyPage = lazy(() => import("./pages/participate/studies/StudyPage"));
const HiddenStudies = lazy(() => import("./pages/participate/studies/HiddenStudies"));
const FinishCode = lazy(() => import("./pages/participate/studies/FinishCode"));
const MyStudies = lazy(() => import("./pages/participate/after/MyStudies"));
const MyDecision = lazy(() => import("./pages/participate/after/Decision"));
const AskDecision = lazy(() => import("./pages/participate/after/Ask"));
const StopEmails = lazy(() => import("./pages/participate/StopEmail"));
const ParticipantProfile = lazy(() => import("./pages/dashboard/participants/Profile"));
const Money = lazy(() => import("./pages/participate/money/Money"));
const PayoutMethodPage = lazy(() => import("./pages/participate/money/PayoutMethod"));
const CashOut = lazy(() => import("./pages/participate/money/CashOut"));
const PayoutStatus = lazy(() => import("./pages/participate/money/PayoutStatus"));
const ParticipantSettings = lazy(() => import("./pages/participate/account/Settings"));
const YourData = lazy(() => import("./pages/participate/account/YourData"));
const ParticipantHelp = lazy(() => import("./pages/participate/account/Help"));
const ReportStudy = lazy(() => import("./pages/participate/account/ReportStudy"));
const AccountClosed = lazy(() => import("./pages/participate/account/PublicPages").then((m) => ({ default: m.AccountClosed })));
const ConfirmNewEmail = lazy(() => import("./pages/participate/account/PublicPages").then((m) => ({ default: m.ConfirmNewEmail })));
const Messages = lazy(() => import("./pages/dashboard/participants/Messages"));
const ResearcherPending = lazy(() => import("./pages/landing/ResearcherPending"));
const ResearcherDashboardLayout = lazy(() => import("./layouts/ResearcherDashboardLayout"));
const ResearcherHome = lazy(() => import("./pages/dashboard/researchers/ResearcherHome"));
const Studies = lazy(() => import("./pages/dashboard/researchers/Studies"));
const NewStudy = lazy(() => import("./pages/dashboard/researchers/NewStudy"));
const CostEstimate = lazy(() => import("./pages/dashboard/researchers/CostEstimate"));
const PlanPage = lazy(() => import("./pages/plan/PlanPage"));
const LaunchPay = lazy(() => import("./pages/launch/LaunchPages").then((m) => ({ default: m.LaunchPay })));
const LaunchReview = lazy(() => import("./pages/launch/LaunchPages").then((m) => ({ default: m.LaunchReview })));
const LaunchStatus = lazy(() => import("./pages/launch/LaunchPages").then((m) => ({ default: m.LaunchStatus })));
const OldEditorRedirect = lazy(() => import("./pages/plan/OldEditorRedirect"));
const FinishLink = lazy(() => import("./pages/landing/FinishLink"));
const Projects = lazy(() => import("./pages/dashboard/researchers/Projects"));
const Project = lazy(() => import("./pages/dashboard/researchers/Project"));
const Wallet = lazy(() => import("./pages/dashboard/researchers/Wallet"));
const Refer = lazy(() => import("./pages/dashboard/researchers/Refer"));
const Invite = lazy(() => import("./pages/participate/Invite"));
const InviteLanding = lazy(() => import("./pages/access/InviteLanding"));
const WorkspaceTeam = lazy(() => import("./pages/dashboard/researchers/WorkspaceTeam"));
const ResearcherSupport = lazy(() => import("./pages/dashboard/researchers/HelpSupport"));
// The joinStudy team's admin dashboard (its own sign-in by emailed code).
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const adminPage = (name: keyof typeof import("./pages/admin/AdminPages")) =>
  lazy(() => import("./pages/admin/AdminPages").then((m) => ({ default: m[name] })));
const AdminOverview = adminPage("Overview");
const AdminMetrics = lazy(() => import("./pages/admin/AdminMetrics"));
const AdminDirectory = lazy(() => import("./pages/admin/AdminDirectory"));
const AdminPerson = lazy(() => import("./pages/admin/AdminPerson"));
const AdminMessages = lazy(() => import("./pages/admin/AdminMessages").then((m) => ({ default: m.AdminMessages })));
const AdminCompose = lazy(() => import("./pages/admin/AdminMessages").then((m) => ({ default: m.AdminCompose })));
const AdminAllStudies = lazy(() => import("./pages/admin/AdminStudyPages").then((m) => ({ default: m.AdminAllStudies })));
const AdminStudy = lazy(() => import("./pages/admin/AdminStudyPages").then((m) => ({ default: m.AdminStudy })));
const AdminOrganisations = adminPage("Organisations");
const AdminParticipants = adminPage("Participants");
const AdminStudies = adminPage("Studies");
const AdminCases = adminPage("Cases");
const AdminAppeals = adminPage("Appeals");
const AdminPayouts = adminPage("Payouts");
const AdminClients = adminPage("Clients");
const AdminActivity = adminPage("Activity");
const ResearcherMessages = lazy(() => import("./pages/dashboard/researchers/Messages"));
const StudyPage = lazy(() => import("./pages/run/StudyPage"));
const BookPage = lazy(() => import("./pages/participant/BookPage"));
const JoinPage = lazy(() => import("./pages/team/JoinPage"));
const SettingsPage = lazy(() => import("./pages/team/SettingsPage"));
const ConfirmEmailChange = lazy(() => import("./pages/team/ConfirmEmailChange"));
const SurveyActions = lazy(() => import("./pages/dashboard/researchers/SurveyActions"));
const CompleteSurvey = lazy(() => import("./pages/landing/CompleteSurvey"));
const FoundingLabs = lazy(() => import("./pages/landing/FoundingLabs"));
const RequestCountry = lazy(() => import("./pages/landing/RequestCountry"));
const AiPilot = lazy(() => import("./pages/landing/AiPilot"));
const ResearcherSignUp = lazy(() => import("./pages/access/ResearcherSignUp"));
const CheckEmail = lazy(() => import("./pages/access/CheckEmail"));
const ConfirmEmail = lazy(() => import("./pages/access/ConfirmEmail"));
const SignIn = lazy(() => import("./pages/access/SignIn"));
const StartPage = lazy(() => import("./pages/access/StartPage"));
const ResetAccess = lazy(() => import("./pages/access/ResetAccess"));
const Privacy = lazy(() => import("./pages/legal/Legal").then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import("./pages/legal/Legal").then((m) => ({ default: m.Terms })));
// Public help and guides (same answers as the in-app Help; guides for what people search for).
const HelpHome = lazy(() => import("./pages/public/HelpPages").then((m) => ({ default: m.HelpHome })));
const ParticipantHelpPublic = lazy(() => import("./pages/public/HelpPages").then((m) => ({ default: m.ParticipantHelp })));
const ResearcherHelpPublic = lazy(() => import("./pages/public/HelpPages").then((m) => ({ default: m.ResearcherHelp })));
const GuidesIndex = lazy(() => import("./pages/public/Guides").then((m) => ({ default: m.GuidesIndex })));
const GuideRoute = lazy(() => import("./pages/public/Guides").then((m) => ({ default: m.GuideRoute })));
const SetupAbout = lazy(() => import("./pages/setup/SetupAbout"));
const SetupVerify = lazy(() => import("./pages/setup/SetupVerify"));
const JoinCountry = lazy(() => import("./pages/participate/JoinCountry"));
const ParticipantSignUp = lazy(() => import("./pages/participate/ParticipantSignUp"));
const ParticipantCheckEmail = lazy(() => import("./pages/participate/ParticipantCheckEmail"));
const ParticipantEmailLink = lazy(() => import("./pages/participate/ParticipantEmailLink"));
const ParticipantWelcome = lazy(() => import("./pages/participate/ParticipantWelcome"));
const VerifyPage = lazy(() => import("./pages/participate/VerifyPage"));
const AboutYou = lazy(() => import("./pages/participate/AboutYou"));
const AboutDone = lazy(() => import("./pages/participate/AboutDone"));
const LinkedinReturn = lazy(() => import("./pages/participate/LinkedinReturn"));

export default function App() {
  return (
    <div style={{ margin: "auto", fontFamily: "var(--js-body)" }}>
      <RouteSEO />
      <ScrollToTop />
      <Toaster />
      <IdleSignOut />
      <AnalyticsRoutes />
      <ConsentBanner />
      <Suspense fallback={<div aria-busy="true" style={{ minHeight: "100vh" }} />}>
      <Routes>
        <Route path="/" element={<HomeLayout />}>
          <Route index element={<Homepage />} />
          <Route path="waitlist" element={<Waitlist />} />
          <Route path="complete-survey" element={<CompleteSurvey />} />
          <Route path="done/:code" element={<FinishLink />} />
          <Route path="researcher-pending" element={<ResearcherPending />} />
          <Route path="founding-labs" element={<FoundingLabs />} />
          <Route path="request-a-country" element={<RequestCountry />} />
          <Route path="ai-pilot" element={<AiPilot />} />
          <Route path="terms" element={<Terms />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="help" element={<HelpHome />} />
          <Route path="help/participants" element={<ParticipantHelpPublic />} />
          <Route path="help/researchers" element={<ResearcherHelpPublic />} />
          <Route path="guides" element={<GuidesIndex />} />
          <Route path="guides/:slug" element={<GuideRoute />} />
        </Route>
        {/* Stage 1: arrive, sign up, sign in (see the "joinStudy Researcher Flow" canvas) */}
        <Route element={<PublicRoute />}>
          <Route path="/auth/sign-up/researcher" element={<ResearcherSignUp />} />
          <Route path="/sign-in" element={<SignIn />} />
          {/* Alpha feedback: choose researcher or participant before any form */}
          <Route path="/start" element={<StartPage />} />
          <Route path="/reset-password" element={<ResetAccess />} />
        </Route>
        <Route path="/auth/researcher/check-email" element={<CheckEmail />} />
        <Route path="/auth/researcher/verify-email" element={<ConfirmEmail />} />
        <Route path="/join/:token" element={<JoinPage />} />
        {/* Refer a friend: an invite link */}
        <Route path="/r/:code" element={<InviteLanding />} />
        <Route path="/settings/confirm-email" element={<ConfirmEmailChange />} />
        {/* Old addresses → their Stage 1 replacements */}
        <Route path="/auth/sign-up/researcher/*" element={<RedirectWithQuery to="/auth/sign-up/researcher" />} />
        <Route path="/auth/login/researcher" element={<RedirectWithQuery to="/sign-in" add={{ intent: "researcher" }} />} />
        <Route path="/auth/login/participant" element={<RedirectWithQuery to="/sign-in" add={{ intent: "participant" }} />} />
        <Route path="/auth/recover-password" element={<RedirectWithQuery to="/reset-password" />} />
        <Route path="/auth/reset-password" element={<RedirectWithQuery to="/reset-password" />} />
        <Route path="/auth/change-password" element={<RedirectWithQuery to="/reset-password" />} />

        {/* Participant Stage 1 (see the "joinStudy Participant Flow" canvas) */}
        <Route element={<PublicRoute />}>
          <Route path="/participate" element={<JoinCountry />} />
          <Route path="/participate/sign-up" element={<ParticipantSignUp />} />
        </Route>
        <Route path="/participate/check-email" element={<ParticipantCheckEmail />} />
        <Route path="/auth/verify-email" element={<ParticipantEmailLink />} />
        <Route path="/participate/stop-emails" element={<StopEmails />} />
        {/* Participant Stage 7: confirm a new email (no sign-in needed), and after closing */}
        <Route path="/participate/confirm-email" element={<ConfirmNewEmail />} />
        <Route path="/participate/closed" element={<AccountClosed />} />
        <Route element={<ProtectedRoute requiredRole="participant" />}>
          <Route path="/participate/welcome" element={<ParticipantWelcome />} />
          <Route path="/participate/verify" element={<VerifyPage />} />
          {/* Participant Stage 2: about you */}
          <Route path="/participate/about" element={<AboutYou />} />
          <Route path="/participate/about/done" element={<AboutDone />} />
          <Route path="/participate/linkedin" element={<LinkedinReturn />} />
          <Route path="/dashboard/participant/complete-profile" element={<Navigate to="/participate/about" replace />} />
        </Route>
        {/* Old participant addresses */}
        <Route path="/auth/sign-up/participant" element={<Navigate to="/participate" replace />} />
        <Route path="/auth/email-sent" element={<RedirectWithQuery to="/participate/check-email" />} />
        {/* Dashboard Routes */}
        {/* Participant Dashboard */}
        <Route element={<ProtectedRoute requiredRole="participant" />}>
          <Route
            path="/dashboard/participant"
            element={<ParticipantDashboardLayout />}
          >
            <Route index element={<ParticipantHome />} />
            <Route path="profile" element={<ParticipantProfile />} />
            {/* Participant Stage 3: finding studies */}
            <Route path="studies" element={<StudiesList />} />
            <Route path="studies/hidden" element={<HiddenStudies />} />
            <Route path="studies/:id" element={<ParticipantStudyPage />} />
            <Route path="studies/:id/finish" element={<FinishCode />} />
            {/* Participant Stage 5: after a study */}
            <Route path="my-studies" element={<MyStudies />} />
            <Route path="my-studies/:id" element={<MyDecision />} />
            <Route path="my-studies/:id/ask" element={<AskDecision />} />
            <Route path="surveys" element={<Navigate to="/dashboard/participant/studies" replace />} />
            {/* Participant Stage 6: get paid */}
            <Route path="earnings" element={<Money />} />
            <Route path="invite" element={<Invite />} />
            <Route path="earnings/method" element={<PayoutMethodPage />} />
            <Route path="earnings/cash-out" element={<CashOut />} />
            <Route path="earnings/payouts/:id" element={<PayoutStatus />} />
            {/* Participant Stage 7: account and help */}
            <Route path="settings" element={<ParticipantSettings />} />
            <Route path="settings/data" element={<YourData />} />
            <Route path="help" element={<ParticipantHelp />} />
            <Route path="studies/:id/report" element={<ReportStudy />} />
            <Route path="support" element={<Navigate to="/dashboard/participant/help" replace />} />
            <Route path="messages" element={<Messages />} />
            <Route path="studies/:id/book" element={<BookPage />} />
          </Route>
        </Route>

        {/* Stage 2: account setup (outside the dashboard, its own pages) */}
        <Route element={<ProtectedRoute requiredRole="researcher" />}>
          <Route path="/setup" element={<SetupAbout />} />
          <Route path="/setup/verify" element={<SetupVerify />} />
          <Route path="/dashboard/researcher/complete-profile" element={<Navigate to="/setup" replace />} />
          {/* Stage 4: the study planner (full page, no sidebar) */}
          <Route path="/dashboard/researcher/studies/:id/plan/:step" element={<PlanPage />} />
          <Route path="/dashboard/researcher/studies/:id/plan" element={<PlanPage />} />
          {/* Stage 5: fund and launch */}
          <Route path="/dashboard/researcher/studies/:id/launch" element={<LaunchReview />} />
          <Route path="/dashboard/researcher/studies/:id/launch/pay" element={<LaunchPay />} />
          <Route path="/dashboard/researcher/studies/:id/launch/status" element={<LaunchStatus />} />
        </Route>

        {/* Researcher Dashboard */}
        <Route element={<ProtectedRoute requiredRole="researcher" />}>
          <Route
            path="/dashboard/researcher"
            element={<ResearcherDashboardLayout />}
          >
            <Route index element={<ResearcherHome />} />
            <Route path="studies" element={<Studies />} />
            <Route path="new" element={<NewStudy />} />
            <Route path="estimate" element={<CostEstimate />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:id" element={<Project />} />
            <Route path="projects/:id/create-survey" element={<OldEditorRedirect />} />
            <Route path="ai-task-builder" element={<Navigate to="/dashboard/researcher/new?method=ai-evaluation" replace />} />
            <Route path="pricing-calculator" element={<Navigate to="/dashboard/researcher/estimate" replace />} />
            <Route path="wallet" element={<Wallet />} />
            <Route path="refer" element={<Refer />} />
            <Route path="survey-actions" element={<SurveyActions />} />
            <Route path="workspace-team" element={<WorkspaceTeam />} />
            <Route path="support" element={<ResearcherSupport />} />
            <Route path="messages" element={<ResearcherMessages />} />
            <Route path="studies/:id" element={<StudyPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
        {/* Admin dashboard */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="metrics" element={<AdminMetrics />} />
          <Route path="people" element={<Navigate to="/admin/people/participants" replace />} />
          <Route path="people/:type" element={<AdminDirectory />} />
          <Route path="people/:type/:id" element={<AdminPerson />} />
          <Route path="all-studies" element={<AdminAllStudies />} />
          <Route path="study/:id" element={<AdminStudy />} />
          <Route path="messages" element={<AdminMessages />} />
          <Route path="messages/new" element={<AdminCompose />} />
          <Route path="organisations" element={<AdminOrganisations />} />
          <Route path="participants" element={<AdminParticipants />} />
          <Route path="studies" element={<AdminStudies />} />
          <Route path="cases" element={<AdminCases />} />
          <Route path="appeals" element={<AdminAppeals />} />
          <Route path="payouts" element={<AdminPayouts />} />
          <Route path="clients" element={<AdminClients />} />
          <Route path="activity" element={<AdminActivity />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </div>
  );
}
