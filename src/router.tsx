import { Routes, Route, Navigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { RequireRole } from "@/components/layout/RequireRole";
import { Landing } from "@/pages/Landing";
import { RoleSelect } from "@/pages/auth/RoleSelect";
import { OperationalDashboard } from "@/pages/operational/Dashboard";
import { OperationalQueue } from "@/pages/operational/Queue";
import { OperationalWorkbench } from "@/pages/operational/Workbench";
import { DomainLeadDashboard } from "@/pages/domain-lead/Dashboard";
import { EscalatedQueue } from "@/pages/domain-lead/EscalatedQueue";
import { ExpertReviewWorkbench } from "@/pages/domain-lead/ExpertReviewWorkbench";
import { ExecutiveDashboard } from "@/pages/executive/Dashboard";
import { AuditConsole } from "@/pages/auditor/Console";
import { ReplayPage } from "@/pages/auditor/Replay";
import { ReplaySearch } from "@/pages/auditor/ReplaySearch";
import { AdminConsole } from "@/pages/admin/Console";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/roles" element={<RoleSelect />} />

      <Route path="/app" element={<AppShell />}>
        <Route
          path="operational"
          element={
            <RequireRole role="operational">
              <OperationalDashboard />
            </RequireRole>
          }
        />
        <Route
          path="operational/queue"
          element={
            <RequireRole role="operational">
              <OperationalQueue />
            </RequireRole>
          }
        />
        <Route
          path="operational/workbench/:id"
          element={
            <RequireRole role="operational">
              <OperationalWorkbench />
            </RequireRole>
          }
        />

        <Route
          path="domain-lead"
          element={
            <RequireRole role="domain-lead">
              <DomainLeadDashboard />
            </RequireRole>
          }
        />
        <Route
          path="domain-lead/escalated"
          element={
            <RequireRole role="domain-lead">
              <EscalatedQueue />
            </RequireRole>
          }
        />
        <Route
          path="domain-lead/review/:id"
          element={
            <RequireRole role="domain-lead">
              <ExpertReviewWorkbench />
            </RequireRole>
          }
        />

        <Route
          path="executive"
          element={
            <RequireRole role="executive">
              <ExecutiveDashboard />
            </RequireRole>
          }
        />

        <Route
          path="auditor"
          element={
            <RequireRole role="auditor">
              <AuditConsole />
            </RequireRole>
          }
        />
        <Route
          path="auditor/replay"
          element={
            <RequireRole role="auditor">
              <ReplaySearch />
            </RequireRole>
          }
        />
        <Route
          path="auditor/replay/:decisionId"
          element={
            <RequireRole role="auditor">
              <ReplayPage />
            </RequireRole>
          }
        />

        <Route
          path="admin"
          element={
            <RequireRole role="admin">
              <AdminConsole />
            </RequireRole>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
