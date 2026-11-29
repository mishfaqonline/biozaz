"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase/client";
import ClientSidebar from "../../components/ClientSidebar";
import PageShell from "../../components/ui/PageShell";
import Button from "../../components/ui/Button";
import { useRequireAuth } from "../../lib/useAuth";
import { buildImagePath, validateImageFile } from "../../lib/uploads";

export default function ClientProfilePage() {
  const session = useRequireAuth("/login");
  const [form, setForm] = useState({
    name: "",
    contact: "",
    contactEmail: "",
    hospitalName: "",
    address: "",
    photoUrl: ""
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [settings, setSettings] = useState({ in_app: true, email: false });

  const loadProfile = async () => {
    if (!session?.access_token) return;
    setLoading(true);
    setStatus("");
    const res = await fetch("/api/client-profile", {
      headers: { Authorization: `Bearer ${session.access_token}` }
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      setStatus(json.error || "Failed to load profile.");
    } else {
      setForm({
        name: json.data?.name || "",
        contact: json.data?.contact || "",
        contactEmail: json.data?.contact_email || "",
        hospitalName: json.data?.hospital_name || "",
        address: json.data?.address || "",
        photoUrl: json.data?.photo_url || ""
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (session) loadProfile();
  }, [session]);

  const loadSettings = async () => {
    if (!session?.access_token) return;
    const res = await fetch("/api/notification-settings", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store"
    });
    const json = await res.json();
    if (res.ok && !json.error) {
      setSettings(json.data || { in_app: true, email: false });
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (session) loadSettings();
  }, [session]);

  const updateSettings = async (nextSettings) => {
    if (!session?.access_token) return;
    const res = await fetch("/api/notification-settings", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify(nextSettings)
    });
    const json = await res.json();
    if (res.ok && !json.error) {
      setSettings(json.data);
    }
  };

  const updateProfile = async (payload) => {
    if (!session?.access_token) return { ok: false, message: "Not authenticated." };
    const res = await fetch("/api/client-profile", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      return { ok: false, message: json.error || "Failed to update profile." };
    }
    setForm({
      name: json.data?.name || "",
      contact: json.data?.contact || "",
      contactEmail: json.data?.contact_email || "",
      hospitalName: json.data?.hospital_name || "",
      address: json.data?.address || "",
      photoUrl: json.data?.photo_url || ""
    });
    return { ok: true };
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus("");
    const result = await updateProfile(form);
    setStatus(result.ok ? "Profile updated." : result.message);
    setLoading(false);
  };

  const handlePhotoUpload = async (file) => {
    if (!file) return;
    if (!session?.user?.id) {
      setStatus("Please sign in again before uploading a photo.");
      return;
    }
    const validation = validateImageFile(file);
    if (!validation.ok) {
      setStatus(validation.error);
      return;
    }
    setLoading(true);
    setStatus("");
    try {
      const filePath = buildImagePath(`clients/${session.user.id}`, validation.extension);
      const { error: uploadError } = await supabase.storage
        .from("client-photos")
        .upload(filePath, file, { cacheControl: "3600", upsert: false });
      if (uploadError) {
        setStatus(uploadError.message);
        setLoading(false);
        return;
      }
      const { data } = supabase.storage.from("client-photos").getPublicUrl(filePath);
      const nextForm = { ...form, photoUrl: data.publicUrl };
      setForm(nextForm);
      const result = await updateProfile(nextForm);
      setStatus(result.ok ? "Photo updated." : result.message);
    } catch {
      setStatus("Photo upload failed.");
    }
    setLoading(false);
  };

  if (!supabase) {
    return (
      <PageShell>
        <div className="max-w-2xl mx-auto">
          <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg">
            Client profile is unavailable because Supabase environment variables are missing.
            Please set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in
            your deploy environment.
          </div>
        </div>
      </PageShell>
    );
  }

  if (!session) {
    return (
      <PageShell>
        <div className="max-w-md mx-auto">
          <div className="card p-6">
            <h1 className="text-2xl font-bold text-slate-900">Client Profile</h1>
            <p className="text-slate-600 mt-2">Please sign in to view your profile.</p>
          </div>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
        <div className="flex flex-col lg:flex-row gap-6">
          <ClientSidebar active="profile" />
          <div className="flex-1">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Profile</p>
              <h1 className="text-2xl font-bold text-slate-900 mt-2">Client Profile</h1>
            </div>
            <span className="text-xs text-slate-500">{session.user?.email}</span>
          </div>

          <form onSubmit={saveProfile} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                className="input"
                placeholder="Client name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                className="input"
                placeholder="Contact number"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
              />
              <input
                className="input"
                placeholder="Contact email"
                value={form.contactEmail}
                onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              />
              <input
                className="input"
                placeholder="Hospital name"
                value={form.hospitalName}
                onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
              />
              <textarea
                className="input md:col-span-2"
                placeholder="Address"
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
              <div className="md:col-span-2">
                <label className="text-xs uppercase tracking-wide text-slate-500">
                  Photo
                </label>
                <div className="mt-2">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                    className="input"
                  />
                </div>
              </div>
            </div>

            <Button className="w-full" disabled={loading}>
              {loading ? "Saving..." : "Save Profile"}
            </Button>
            {status && <p className="text-sm text-slate-600">{status}</p>}
          </form>
        </div>

        <div className="mt-6 grid md:grid-cols-2 gap-6">
          <div className="card p-5">
            <h2 className="text-lg font-semibold text-slate-900">Notifications</h2>
            <p className="text-sm text-slate-600 mt-1">
              Choose how you want to receive updates.
            </p>
            <div className="mt-4 space-y-3 text-sm text-slate-700">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.in_app}
                  onChange={(e) => updateSettings({ ...settings, in_app: e.target.checked })}
                />
                In-app notifications
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={settings.email}
                  onChange={(e) => updateSettings({ ...settings, email: e.target.checked })}
                />
                Email notifications
              </label>
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <a href="/client/dashboard" className="card p-5 text-sm font-semibold text-slate-900">
              Dashboard
              <p className="text-xs text-slate-500 mt-2">Overview of your account.</p>
            </a>
            <a href="/client/warranty" className="card p-5 text-sm font-semibold text-slate-900">
              Warranty Tracking
              <p className="text-xs text-slate-500 mt-2">View your warranty items.</p>
            </a>
            <a href="/client/support" className="card p-5 text-sm font-semibold text-slate-900">
              Support Tickets
              <p className="text-xs text-slate-500 mt-2">Create and track support tickets.</p>
            </a>
            <a href="/client/feedback" className="card p-5 text-sm font-semibold text-slate-900">
              Feedback
              <p className="text-xs text-slate-500 mt-2">Share your experience.</p>
            </a>
          </div>
        </div>
          </div>
        </div>
    </PageShell>
  );
}
