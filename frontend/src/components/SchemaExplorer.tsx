import { useState } from "react";

const TABLE_SCHEMAS: Record<string, string[]> = {
  STAR_SYSTEMS: [
    "SYSTEM_ID (DECIMAL)",
    "SYSTEM_NAME (VARCHAR)",
    "X_COORD (DOUBLE)",
    "Y_COORD (DOUBLE)",
    "Z_COORD (DOUBLE)",
    "STAR_TYPE (VARCHAR)",
    "DISTANCE_LY (DOUBLE)",
    "HAS_HABITABLE_ZONE (BOOLEAN)",
    "DISCOVERED_DATE (DATE)",
  ],
  PLANETS: [
    "PLANET_ID (DECIMAL)",
    "SYSTEM_ID (DECIMAL)",
    "PLANET_NAME (VARCHAR)",
    "PLANET_TYPE (VARCHAR)",
    "ATMOSPHERE (VARCHAR)",
    "RESOURCE_TYPE (VARCHAR)",
    "POPULATION (DECIMAL)",
    "ORBITAL_PERIOD_DAYS (DECIMAL)",
    "DISCOVERY_DATE (DATE)",
  ],
  CREW_MEMBERS: [
    "CREW_ID (DECIMAL)",
    "CREW_NAME (VARCHAR)",
    "RANK (VARCHAR)",
    "ROLE (VARCHAR)",
    "SPECIES (VARCHAR)",
    "ASSIGNED_SHIP (VARCHAR)",
    "HIRE_DATE (DATE)",
    "SALARY (DECIMAL)",
  ],
  CARGO_MANIFESTS: [
    "MANIFEST_ID (DECIMAL)",
    "ORIGIN_SYSTEM (DECIMAL)",
    "DEST_SYSTEM (DECIMAL)",
    "CARGO_TYPE (VARCHAR)",
    "QUANTITY (DECIMAL)",
    "VALUE_CREDITS (DECIMAL)",
    "SHIP_DATE (DATE)",
    "ARRIVAL_DATE (DATE)",
    "STATUS (VARCHAR)",
  ],
  TRADE_ROUTES: [
    "ROUTE_ID (DECIMAL)",
    "FROM_SYSTEM (DECIMAL)",
    "TO_SYSTEM (DECIMAL)",
    "DISTANCE_LY (DOUBLE)",
    "DANGER_LEVEL (DECIMAL)",
    "PROFITABILITY (DECIMAL)",
    "ACTIVE (BOOLEAN)",
  ],
  ALIEN_TRANSMISSIONS: [
    "TRANSMISSION_ID (DECIMAL)",
    "SOURCE_SYSTEM (DECIMAL)",
    "FREQUENCY_GHZ (DOUBLE)",
    "MESSAGE_RAW (VARCHAR)",
    "DECODED_TEXT (VARCHAR)",
    "RECEIVED_TIMESTAMP (TIMESTAMP)",
    "SIGNAL_STRENGTH (DECIMAL)",
  ],
};

interface SchemaExplorerProps {
  tablesUsed: string[];
}

export default function SchemaExplorer({ tablesUsed }: SchemaExplorerProps) {
  const [openTables, setOpenTables] = useState<Set<string>>(
    new Set(tablesUsed)
  );

  const toggle = (table: string) => {
    setOpenTables((prev) => {
      const next = new Set(prev);
      if (next.has(table)) next.delete(table);
      else next.add(table);
      return next;
    });
  };

  return (
    <div className="schema-explorer">
      <h3>Schema Reference</h3>
      {Object.entries(TABLE_SCHEMAS).map(([table, columns]) => (
        <div key={table} className="schema-table">
          <div
            className={`schema-table-name ${openTables.has(table) ? "open" : ""}`}
            onClick={() => toggle(table)}
          >
            {table}
            {tablesUsed.includes(table) && (
              <span style={{ color: "var(--accent-amber)", fontSize: "0.65rem" }}>
                USED
              </span>
            )}
          </div>
          {openTables.has(table) && (
            <div className="schema-columns">
              {columns.map((col) => (
                <span key={col}>{col}</span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
