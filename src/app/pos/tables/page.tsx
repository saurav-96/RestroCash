"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Users, Calculator } from "lucide-react";
import { usePos } from "@/components/pos/PosShell";
import { useMarketplace } from "@/context/MarketplaceContext";
import type { DiningTable } from "@/lib/types";

const STATUS_STYLE: Record<DiningTable["status"], string> = {
  available: "bg-emerald-50 border-emerald-300 text-emerald-900",
  occupied: "bg-rose-50 border-rose-300 text-rose-900",
  reserved: "bg-amber-50 border-amber-300 text-amber-900",
  billing: "bg-indigo-50 border-indigo-300 text-indigo-900",
};

export default function PosTablesPage() {
  const { activeBusinessId } = usePos();
  const { toast } = useMarketplace();
  const [tables, setTables] = useState<DiningTable[]>([]);
  const [newNumber, setNewNumber] = useState("");
  const [newFloor, setNewFloor] = useState("Ground Floor");
  const [newCap, setNewCap] = useState(4);

  const load = () => {
    if (!activeBusinessId) return;
    fetch(`/api/pos/tables?businessId=${activeBusinessId}`)
      .then((r) => r.json())
      .then((j) => setTables(j.data || []));
  };

  useEffect(load, [activeBusinessId]);

  const floors = useMemo(() => {
    const map = new Map<string, DiningTable[]>();
    for (const t of tables) {
      if (!map.has(t.floor_name)) map.set(t.floor_name, []);
      map.get(t.floor_name)!.push(t);
    }
    return Array.from(map.entries());
  }, [tables]);

  async function updateStatus(id: number, status: DiningTable["status"]) {
    const res = await fetch(`/api/pos/tables/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setTables((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
      toast(`Table marked ${status}`, "info");
    }
  }

  async function addTable(e: React.FormEvent) {
    e.preventDefault();
    if (!activeBusinessId || !newNumber.trim()) return;
    const res = await fetch("/api/pos/tables", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        business_id: activeBusinessId,
        table_number: newNumber,
        floor_name: newFloor,
        capacity: newCap,
      }),
    });
    if (res.ok) {
      setNewNumber("");
      toast("Table added!");
      load();
    } else {
      toast("Could not add table", "error");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Tables &amp; Floor Plan</h1>
          <p className="text-sm text-[#6B5E62]">Live dining table status across floors.</p>
        </div>

        <form onSubmit={addTable} className="flex flex-wrap items-center gap-2">
          <input value={newNumber} onChange={(e) => setNewNumber(e.target.value)} placeholder="T9" required className="w-20 px-3 py-2 rounded-full bg-white border border-[#EBD8D0] text-xs" />
          <input value={newFloor} onChange={(e) => setNewFloor(e.target.value)} placeholder="Floor" className="w-32 px-3 py-2 rounded-full bg-white border border-[#EBD8D0] text-xs" />
          <input type="number" min={1} max={20} value={newCap} onChange={(e) => setNewCap(Number(e.target.value))} className="w-16 px-3 py-2 rounded-full bg-white border border-[#EBD8D0] text-xs" />
          <button type="submit" className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#4A1525] text-white text-xs font-bold cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Table
          </button>
        </form>
      </div>

      {floors.map(([floorName, list]) => (
        <section key={floorName} className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#4A1525]">{floorName}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {list.map((t) => (
              <div key={t.id} className={`rounded-2xl border-2 p-4 space-y-3 ${STATUS_STYLE[t.status]}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-display text-2xl font-bold">{t.table_number}</p>
                    <p className="text-xs inline-flex items-center gap-1 opacity-80">
                      <Users className="w-3 h-3" /> {t.capacity} seats
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/80 text-[10px] font-bold uppercase">
                    {t.status}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {(["available", "occupied", "reserved", "billing"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => updateStatus(t.id, s)}
                      className={`px-2 py-1 rounded-full text-[10px] font-bold capitalize cursor-pointer ${
                        t.status === s ? "bg-[#1F171A] text-white" : "bg-white/70 hover:bg-white"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                <Link
                  href={`/pos/terminal?tableId=${t.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold underline"
                >
                  <Calculator className="w-3.5 h-3.5" /> New Order
                </Link>
              </div>
            ))}
          </div>
        </section>
      ))}
      {floors.length === 0 && (
        <div className="rounded-3xl bg-white border border-[#EBD8D0] p-12 text-center text-sm text-[#6B5E62]">
          No tables configured for this business yet. Use the form above to add your first table.
        </div>
      )}
    </div>
  );
}
