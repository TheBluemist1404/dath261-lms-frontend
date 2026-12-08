import { createFileRoute } from "@tanstack/react-router";
import { AuditLogPage } from "@/features/admin/components/audit-log-page";

export const Route = createFileRoute("/_layout/admin/audit-log")({
	component: AuditLogPage,
});
