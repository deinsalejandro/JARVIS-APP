"use client";

import { useFormStatus } from "react-dom";
import { Plus, Trash2, Loader2 } from "lucide-react";

/** Botón de envío con estado de carga (usa el estado del <form> contenedor). */
export function SubmitButton({ label = "Añadir" }: { label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-700 disabled:opacity-50"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
      {label}
    </button>
  );
}

/** Botón de borrado: form mínimo que invoca una server action con el id. */
export function DeleteButton({
  action,
  id,
}: {
  action: (formData: FormData) => void;
  id: string;
}) {
  return (
    <form action={action} className="inline">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="rounded p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
        aria-label="Eliminar"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  );
}
