"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
    page: number;
    pageSize: number;
    totalItems: number;
    onPageChange: (page: number) => void;
}

export function Pagination({ page, pageSize, totalItems, onPageChange }: PaginationProps) {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(page, 0), totalPages - 1);
    const from = totalItems === 0 ? 0 : safePage * pageSize + 1;
    const to = Math.min((safePage + 1) * pageSize, totalItems);

    if (totalItems <= pageSize) return null;

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e9e6f5] px-3 py-3 text-sm">
            <p className="font-semibold text-muted-foreground">
                Hiển thị {from}-{to} / {totalItems} mục
            </p>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => onPageChange(safePage - 1)}
                    disabled={safePage === 0}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 font-bold disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ChevronLeft className="h-4 w-4" /> Trước
                </button>
                <span className="min-w-24 text-center font-bold">
                    Trang {safePage + 1} / {totalPages}
                </span>
                <button
                    type="button"
                    onClick={() => onPageChange(safePage + 1)}
                    disabled={safePage >= totalPages - 1}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border px-3 font-bold disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Sau <ChevronRight className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
