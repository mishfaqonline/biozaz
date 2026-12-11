"use client";

import React from "react";
import { ImagePlus, UserPlus, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import AdminPanel from "./AdminPanel";
import AdminPageHeader from "./AdminPageHeader";

export default function AdminClientPanel({
  onClose,
  editingUserId,
  updateUser,
  createClientUser,
  labelClass = "admin-label",
  inputClass = "admin-input",
  clientName,
  setClientName,
  clientContact,
  setClientContact,
  clientContactEmail,
  setClientContactEmail,
  clientHospital,
  setClientHospital,
  clientAddress,
  setClientAddress,
  clientEmail,
  setClientEmail,
  clientPassword,
  setClientPassword,
  clientLoading,
  clientStatus,
  clientPhotoUrl,
  handleClientPhotoUpload
}) {
  return (
    <div className="admin-view">
      <AdminPageHeader
        eyebrow="People"
        title={editingUserId ? "Edit client" : "Register client"}
        description="Capture the client profile and issue portal credentials in one step. The account is created with the existing admin-users API."
        actions={
          onClose ? (
            <Button
              type="button"
              variant="secondary"
              className="min-h-[42px] px-4 py-2.5"
              onClick={onClose}
            >
              <X className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Close
            </Button>
          ) : null
        }
      />

      <AdminPanel
        title={editingUserId ? "Client profile" : "New client account"}
        description="All profile fields below are required by the API. Passwords are only used to create or reset the login."
      >
        <form onSubmit={editingUserId ? updateUser : createClientUser} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="admin-client-name">
                Client name <span className="text-rose-600">*</span>
              </label>
              <input
                id="admin-client-name"
                type="text"
                placeholder="Full name"
                className={inputClass}
                value={clientName}
                onChange={(event) => setClientName(event.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-client-contact">
                Contact number <span className="text-rose-600">*</span>
              </label>
              <input
                id="admin-client-contact"
                type="tel"
                placeholder="+92 300 0000000"
                className={inputClass}
                value={clientContact}
                onChange={(event) => setClientContact(event.target.value)}
                autoComplete="tel"
                required
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-client-contact-email">
                Contact email <span className="text-rose-600">*</span>
              </label>
              <input
                id="admin-client-contact-email"
                type="email"
                placeholder="contact@hospital.com"
                className={inputClass}
                value={clientContactEmail}
                onChange={(event) => setClientContactEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-client-hospital">
                Hospital name <span className="text-rose-600">*</span>
              </label>
              <input
                id="admin-client-hospital"
                type="text"
                placeholder="Hospital or clinic"
                className={inputClass}
                value={clientHospital}
                onChange={(event) => setClientHospital(event.target.value)}
                autoComplete="organization"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="admin-client-address">
                Address <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="admin-client-address"
                placeholder="Street, city and postal code"
                className={inputClass}
                rows={2}
                value={clientAddress}
                onChange={(event) => setClientAddress(event.target.value)}
                autoComplete="street-address"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="admin-client-photo">
                Client photo
              </label>
              <div className="flex flex-col gap-3 rounded-xl border border-dashed border-admin-line bg-slate-50/60 p-3 sm:flex-row sm:items-center">
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-admin-line bg-white">
                  {clientPhotoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={clientPhotoUrl}
                      alt={clientName || "Client"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImagePlus className="h-5 w-5 text-slate-500" aria-hidden="true" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="admin-client-photo"
                    className="inline-flex cursor-pointer items-center rounded-lg border border-admin-line bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
                  >
                    Choose photo
                  </label>
                  <p className="mt-1 text-[11px] text-slate-500">
                    JPEG, PNG or WebP. Uploaded through the existing client-photos bucket.
                  </p>
                  <input
                    id="admin-client-photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => handleClientPhotoUpload(event.target.files?.[0])}
                    className="sr-only"
                    disabled={clientLoading}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-client-email">
                Login email <span className="text-rose-600">*</span>
              </label>
              <input
                id="admin-client-email"
                type="email"
                placeholder="client@hospital.com"
                className={inputClass}
                value={clientEmail}
                onChange={(event) => setClientEmail(event.target.value)}
                autoComplete="off"
                required
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-client-password">
                Temporary password {editingUserId ? null : <span className="text-rose-600">*</span>}
              </label>
              <input
                id="admin-client-password"
                type="password"
                placeholder={editingUserId ? "Leave blank to keep the current password" : "Minimum 8 characters"}
                className={inputClass}
                value={clientPassword}
                onChange={(event) => setClientPassword(event.target.value)}
                autoComplete="new-password"
                minLength={editingUserId ? undefined : 8}
                required={!editingUserId}
              />
            </div>
          </div>

          {clientStatus ? (
            <div
              role="status"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700"
            >
              {clientStatus}
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-2 border-t border-admin-line/70 pt-4 sm:flex-row sm:justify-end">
            {onClose ? (
              <Button
                type="button"
                variant="secondary"
                className="min-h-[42px] px-4 py-2.5"
                onClick={onClose}
                disabled={clientLoading}
              >
                Cancel
              </Button>
            ) : null}
            <Button
              type="submit"
              className="min-h-[42px] px-4 py-2.5"
              disabled={clientLoading}
            >
              <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {clientLoading
                ? editingUserId
                  ? "Updating…"
                  : "Creating…"
                : editingUserId
                  ? "Update client"
                  : "Create client account"}
            </Button>
          </div>
        </form>
      </AdminPanel>
    </div>
  );
}
