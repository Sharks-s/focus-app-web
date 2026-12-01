"use client";

import { Suspense } from "react";
import { Tabs, useActiveTab } from "@/components/ui/Tabs";
import { AiLogsPanel } from "@/features/ai-logs";
import { SessionMonitorTable } from "@/features/sessions-monitor";
import { ViolationsPanel } from "@/features/violations";

const TABS = [
    { key: "sessions", label: "Phiên tập trung" },
    { key: "violations", label: "Nhật ký vi phạm" },
    { key: "ai-logs", label: "Nhật ký AI" },
];

function MonitoringPageInner() {
    const activeTab = useActiveTab("sessions");

    return (
        <div className="flex flex-col gap-5">
            <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#483bfc]">
                    Vận hành
                </p>
                <h1>Giám sát & Vận hành</h1>
                <p className="text-sm font-semibold text-muted-foreground">
                    Theo dõi các phiên tập trung đang chạy, vi phạm và nhật ký AI.
                </p>
            </div>
            <Tabs tabs={TABS} defaultTab="sessions" />

            {activeTab === "sessions" && <SessionMonitorTable />}
            {activeTab === "violations" && <ViolationsPanel />}
            {activeTab === "ai-logs" && <AiLogsPanel />}
        </div>
    );
}

export default function MonitoringPage() {
    return (
        <Suspense fallback={null}>
            <MonitoringPageInner />
        </Suspense>
    );
}
