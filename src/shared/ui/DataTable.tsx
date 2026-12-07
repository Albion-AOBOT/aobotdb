import type { ReactNode } from 'react'
import { flexRender } from '@tanstack/react-table'
import { getPaginationRowModel, getSortedRowModel, useLegacyTable } from '@tanstack/react-table/legacy'
import type { LegacyColumnDef } from '@tanstack/react-table/legacy'
import type { RowData, SortingState } from '@tanstack/react-table'

import { Button } from './Button'
import { cn } from './cn'
import { t } from '../i18n'

export type TableColumn<TData extends RowData> = LegacyColumnDef<TData, unknown> & {
  numeric?: boolean
}

export function DataTable<TData extends RowData>({
  data,
  columns,
  empty,
  initialSorting,
  pageSize,
  caption,
}: {
  data: TData[]
  columns: TableColumn<TData>[]
  empty?: ReactNode
  initialSorting?: SortingState
  pageSize?: number
  caption?: string
}) {
  const table = useLegacyTable<TData>({
    data,
    columns,
    initialState: {
      sorting: initialSorting ?? [],
      ...(pageSize ? { pagination: { pageIndex: 0, pageSize } } : {}),
    },
    ...(pageSize ? { getPaginationRowModel: getPaginationRowModel() } : {}),
    getSortedRowModel: getSortedRowModel(),
  })

  if (data.length === 0) {
    return <>{empty ?? <p className="p-4 text-sm text-muted-fg">{t('common.noData')}</p>}</>
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border-2 border-ink bg-surface">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead className="bg-surface-2">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const sortable = header.column.getCanSort()
                  const sorted = header.column.getIsSorted()
                  const numeric =
                    (header.column.columnDef as TableColumn<TData>).numeric === true
                  return (
                    <th
                      className={cn(
                        'border-b-2 border-ink px-3 py-2 text-xs font-bold uppercase tracking-wide text-muted-fg',
                        numeric ? 'text-right' : 'text-left',
                      )}
                      key={header.id}
                      scope="col"
                    >
                      {header.isPlaceholder ? null : sortable ? (
                        <button
                          className="inline-flex items-center gap-1 hover:text-accent-strong focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-focus/60"
                          onClick={header.column.getToggleSortingHandler()}
                          type="button"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <span aria-hidden="true">{sorted === 'asc' ? '↑' : sorted === 'desc' ? '↓' : '↕'}</span>
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr className="h-12 border-t border-ink/15 hover:bg-highlight-soft/40" key={row.id}>
                {row.getVisibleCells().map((cell) => {
                  const numeric =
                    (cell.column.columnDef as TableColumn<TData>).numeric === true
                  return (
                    <td
                      className={cn(
                        'px-3 py-2 align-middle',
                        numeric && 'text-right font-semibold tabular-nums',
                      )}
                      key={cell.id}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pageSize ? (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Button
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            size="sm"
            variant="secondary"
          >
            {t('common.previous')}
          </Button>
          <span className="font-bold tabular-nums">
            {t('common.pageOf', {
              page: table.getState().pagination.pageIndex + 1,
              total: Math.max(1, table.getPageCount()),
            })}
          </span>
          <Button
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            size="sm"
            variant="secondary"
          >
            {t('common.next')}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
