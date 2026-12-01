"use client";

import { useState } from "react";
import { Activity, Clock3, Repeat, TimerReset, Users } from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import { useSystemAnalytics } from "../hooks/useSystemAnalytics";
import type { HourlyStudyPoint } from "../types/systemAnalytics.types";

const DAY_OPTIONS = [7, 30, 90];
const COMPLETION_PAGE_SIZE = 7;

function formatNumber(value?: number | null) {
    return new Intl.NumberFormat("vi-VN").format(value ?? 0);
}

function formatPercent(value?: number | null) {
    return `${Math.round(value ?? 0)}%`;
}

export function SystemAnalyticsDashboard() {
    const [days, setDays] = useState(30);
    const [completionPage, setCompletionPage] = useState(0);
    const { data, isPending, isError, isFetching } = useSystemAnalytics(days);
    const summary = data?.summary;
    const completionTrend = (data?.completionTrend ?? []).toSorted(
        (a, b) => Date.parse(b.date) - Date.parse(a.date),
    );
    const page = Math.min(completionPage, Math.max(0, Math.ceil(completionTrend.length / COMPLETION_PAGE_SIZE) - 1));
    const firstRow = page * COMPLETION_PAGE_SIZE;
    const completionRows = completionTrend.slice(firstRow, firstRow + COMPLETION_PAGE_SIZE);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold">Phân tích hệ thống</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Tổng hợp hoạt động tập trung trên toàn hệ thống.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {isFetching && <span className="text-xs text-muted-foreground">Đang cập nhật...</span>}
                    <div className="flex rounded-md border p-1">
                        {DAY_OPTIONS.map((option) => (
                            <button
                                key={option}
                                onClick={() => {
                                    setDays(option);
                                    setCompletionPage(0);
                                }}
                                className={`rounded px-3 py-1.5 text-sm ${days === option ? "bg-black text-white" : "hover:bg-gray-100"}`}
                            >
                                {option} ngày
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {isError && (
                <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                    Không thể tải số liệu phân tích hệ thống. Vui lòng thử lại.
                </p>
            )}
            {isPending && <p className="text-sm text-muted-foreground">Đang tải...</p>}

            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                <MetricCard icon={Users} label="Người dùng hoạt động" value={formatNumber(summary?.activeUsers)} sub={`${formatNumber(summary?.totalUsers)} người dùng tất cả`} />
                <MetricCard icon={TimerReset} label="Phiên đã bắt đầu" value={formatNumber(summary?.startedSessions)} sub={`${formatNumber(summary?.completedSessions)} phiên hoàn thành`} />
                <MetricCard icon={Activity} label="Tỷ lệ hoàn thành" value={formatPercent(summary?.completionRate)} sub="Phiên hoàn thành / phiên đã bắt đầu" />
                <MetricCard icon={Repeat} label="Tỷ lệ quay lại" value={formatPercent(summary?.retentionRate)} sub={`${days} ngày gần nhất`} />
                <MetricCard icon={Clock3} label="Thời lượng phiên trung bình" value={`${Math.round(summary?.avgSessionMinutes ?? 0)} phút`} sub="Thời lượng trung bình" />
            </div>

            {data && (
                <div className="grid gap-5 xl:grid-cols-2">
                    <section className="rounded-md border bg-white p-4">
                        <h2 className="font-semibold">Giờ học cao điểm</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Số phiên bắt đầu theo từng giờ trong ngày.</p>
                        <HourlyBars data={data.hourlyStudy} />
                    </section>

                    <section className="rounded-md border bg-white p-4">
                        <h2 className="font-semibold">Người dùng quay lại</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Tỷ lệ user quay lại theo cohort/mốc ngày.</p>
                        <div className="mt-4 space-y-3">
                            {data.retention.length === 0 && (
                                <p className="text-sm text-muted-foreground">Chưa có dữ liệu người dùng quay lại.</p>
                            )}
                            {data.retention.map((item) => (
                                <div key={item.cohort}>
                                    <div className="mb-1 flex items-center justify-between text-sm">
                                        <span>{item.cohort}</span>
                                        <span className="font-medium">
                                            {formatPercent(item.retentionRate)}
                                            <span className="text-muted-foreground">
                                                {" "}-
                                                {" "}{formatNumber(item.retainedUsers)}/{formatNumber(item.cohortUsers)} users
                                            </span>
                                        </span>
                                    </div>
                                    <div className="h-2 rounded-full bg-gray-100">
                                        <div className="h-2 rounded-full bg-black" style={{ width: `${Math.min(Math.max(item.retentionRate, 0), 100)}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="rounded-md border bg-white p-4 xl:col-span-2">
                        <h2 className="font-semibold">Tỷ lệ hoàn thành phiên</h2>
                        <p className="mt-1 text-sm text-muted-foreground">Số phiên bắt đầu và hoàn thành theo ngày.</p>
                        <div className="mt-4 overflow-x-auto rounded-md border">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 text-left">
                                    <tr>
                                        <th className="px-3 py-2">Ngày</th>
                                        <th className="px-3 py-2 text-right">Đã bắt đầu</th>
                                        <th className="px-3 py-2 text-right">Đã hoàn thành</th>
                                        <th className="px-3 py-2 text-right">Tỷ lệ hoàn thành</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {completionRows.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-3 py-6 text-center text-muted-foreground">
                                                Chưa có dữ liệu hoàn thành phiên.
                                            </td>
                                        </tr>
                                    )}
                                    {completionRows.map((item) => (
                                        <tr key={item.date} className="border-t">
                                            <td className="px-3 py-2">{new Date(item.date).toLocaleDateString("vi-VN")}</td>
                                            <td className="px-3 py-2 text-right">{formatNumber(item.started)}</td>
                                            <td className="px-3 py-2 text-right">{formatNumber(item.completed)}</td>
                                            <td className="px-3 py-2 text-right">{formatPercent(item.rate)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <Pagination
                                page={page}
                                pageSize={COMPLETION_PAGE_SIZE}
                                totalItems={completionTrend.length}
                                onPageChange={setCompletionPage}
                            />
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

function MetricCard({
    icon: Icon,
    label,
    value,
    sub,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
    sub: string;
}) {
    return (
        <div className="rounded-md border bg-white p-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="h-4 w-4" />
                <span>{label}</span>
            </div>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
        </div>
    );
}

function HourlyBars({ data }: { data: HourlyStudyPoint[] }) {
    const maxSessions = Math.max(...data.map((item) => item.sessions), 1);

    if (data.length === 0) {
        return <p className="mt-4 text-sm text-muted-foreground">Chưa có dữ liệu theo giờ.</p>;
    }

    return (
        <div className="mt-4 grid grid-cols-12 gap-2">
            {data.map((item) => (
                <div key={item.hour} className="flex h-44 flex-col justify-end gap-2">
                    <div className="flex flex-1 items-end rounded bg-gray-50 px-1">
                        <div
                            className="w-full rounded-t bg-black"
                            style={{ height: `${Math.max((item.sessions / maxSessions) * 100, 4)}%` }}
                            title={`${item.hour}:00 - ${formatNumber(item.sessions)} phiên`}
                        />
                    </div>
                    <div className="text-center text-xs text-muted-foreground">{String(item.hour).padStart(2, "0")}</div>
                </div>
            ))}
        </div>
    );
}
