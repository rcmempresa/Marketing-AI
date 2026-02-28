"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { getStoredUser } from "@/lib/auth";
import { api } from "@/lib/api";

export default function SettingsPage() {
  const user = getStoredUser();
  const [saved, setSaved] = useState(false);

  const { register, handleSubmit } = useForm({
    defaultValues: {
      full_name: user?.full_name || "",
      company_name: user?.company_name || "",
    },
  });

  const onSubmit = async (data: { full_name: string; company_name: string }) => {
    try {
      await api.put("/auth/me", data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {}
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Definições</h1>
        <p className="text-gray-500 text-sm mt-1">Gerencie o seu perfil e configurações</p>
      </div>

      <div className="card max-w-xl">
        <h2 className="font-semibold text-gray-900 mb-4">Perfil</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              value={user?.email || ""}
              disabled
              className="input bg-gray-50 text-gray-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="label">Nome completo</label>
            <input {...register("full_name")} className="input" />
          </div>
          <div>
            <label className="label">Empresa</label>
            <input {...register("company_name")} className="input" />
          </div>

          {saved && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-lg">
              Guardado com sucesso!
            </div>
          )}

          <button type="submit" className="btn-primary">
            Guardar Alterações
          </button>
        </form>
      </div>
    </div>
  );
}
