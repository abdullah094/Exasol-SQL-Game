interface ResultsTableProps {
  columns: string[] | null;
  rows: (string | number | null)[][] | null;
  rowCount: number | null;
  truncated?: boolean;
  executionTime?: number;
  error: string | null;
}

export default function ResultsTable({
  columns,
  rows,
  rowCount,
  truncated,
  executionTime,
  error,
}: ResultsTableProps) {
  return (
    <div className="results-section">
      <div className="results-header">
        <span>Results</span>
        <span>
          {rowCount !== null && `${rowCount} rows`}
          {truncated && " (truncated)"}
          {executionTime !== undefined && ` | ${executionTime}ms`}
        </span>
      </div>
      <div className="results-body">
        {error ? (
          <div className="results-error">{error}</div>
        ) : !columns || columns.length === 0 ? (
          <div className="results-empty">
            Run a query to see results here
          </div>
        ) : (
          <table className="results-table">
            <thead>
              <tr>
                {columns.map((col, i) => (
                  <th key={i}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows?.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>
                      {cell === null ? (
                        <span style={{ color: "var(--text-muted)" }}>NULL</span>
                      ) : (
                        String(cell)
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
