"use client";

import React from "react";
import AdminSidebar from "./AdminSidebar";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import OverlayPanel from "../../../components/ui/OverlayPanel";

export default function AdminClientPanel({
  activePanel,
  openPanel,
  onClose,
  editingUserId,
  updateUser,
  createClientUser,
  labelClass,
  inputClass,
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
  handleClientPhotoUpload
}) {
  return (
    <OverlayPanel
      title={editingUserId ? "Edit Client" : "Client Registration"}
      onClose={onClose}
      sidebar={<AdminSidebar activePanel={activePanel} openPanel={openPanel} />}
    >
      <p className="text-sm text-slate-600 mb-6">
        Capture client details and issue a login in one step.
      </p>
      <Card className="p-6">
        <form
          onSubmit={editingUserId ? updateUser : createClientUser}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Client Name</label>
              <input
                type="text"
                placeholder="Client name"
                className={inputClass}
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Contact Number</label>
              <input
                type="text"
                placeholder="Contact number"
                className={inputClass}
                value={clientContact}
                onChange={(e) => setClientContact(e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Contact Email</label>
              <input
                type="email"
                placeholder="Contact email"
                className={inputClass}
                value={clientContactEmail}
                onChange={(e) => setClientContactEmail(e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Hospital Name</label>
              <input
                type="text"
                placeholder="Hospital name"
                className={inputClass}
                value={clientHospital}
                onChange={(e) => setClientHospital(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Address</label>
              <textarea
                placeholder="Address"
                className={inputClass}
                rows={2}
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelClass}>Client Photo</label>
              <div className="mt-2">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleClientPhotoUpload(e.target.files?.[0])}
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Login Email</label>
              <input
                type="email"
                placeholder="Client login email"
                className={inputClass}
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Temporary Password</label>
              <input
                type="password"
                placeholder={editingUserId ? "Leave blank to keep" : "Min 8 characters"}
                className={inputClass}
                value={clientPassword}
                onChange={(e) => setClientPassword(e.target.value)}
              />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={clientLoading}>
            {clientLoading
              ? editingUserId
                ? "Updating..."
                : "Creating..."
              : editingUserId
                ? "Update Client"
                : "Create Client User"}
          </Button>
          {clientStatus && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
              {clientStatus}
            </div>
          )}
        </form>
      </Card>
    </OverlayPanel>
  );
}
