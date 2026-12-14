"use client";

import { useState } from "react";
import { updateOrderStatus } from "@/actions/updateOrderStatus";
import { orderStatuses } from "@/constants";

export default function OrderStatusControl({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const [selectedStatus, setSelectedStatus] = useState(status);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function saveStatus(nextStatus: string) {
    const previousStatus = selectedStatus;
    setSelectedStatus(nextStatus);
    setPending(true);
    setError("");
    setMessage("");

    const formData = new FormData();
    formData.set("id", id);
    formData.set("status", nextStatus);

    try {
      await updateOrderStatus(formData);
      setMessage("Statut enregistré.");
    } catch (cause) {
      console.error("Could not save the selected order status.", cause);
      setSelectedStatus(previousStatus);
      setError("Le statut n’a pas pu être enregistré. Réessayez.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <select
        value={selectedStatus}
        aria-label={`Statut de la commande ${id.slice(-6)}`}
        aria-busy={pending}
        disabled={pending}
        onChange={(event) => void saveStatus(event.currentTarget.value)}
        className="border border-stone-300 px-2 py-2 disabled:cursor-wait disabled:opacity-60"
      >
        {!Object.prototype.hasOwnProperty.call(orderStatuses, selectedStatus) && (
          <option value={selectedStatus}>{selectedStatus}</option>
        )}
        {Object.entries(orderStatuses).map(([value, label]) => (
          <option value={value} key={value}>{label}</option>
        ))}
      </select>
      {pending && <span className="text-xs text-stone-500">Enregistrement…</span>}
      {message && <span className="text-xs text-emerald-700" role="status">{message}</span>}
      {error && <span className="text-xs text-red-700" role="alert">{error}</span>}
    </div>
  );
}
