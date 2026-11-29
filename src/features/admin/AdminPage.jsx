"use client";

import React, { useEffect, useState } from "react";
import dynamicImport from "next/dynamic";
import { supabase } from "../../lib/supabase/client";
import { slugify } from "../../utils/slugify";
import { buildImagePath, validateImageFile } from "../../lib/uploads";
import AdminSidebar from "./components/AdminSidebar";
import AdminHeader from "./components/AdminHeader";
import AdminStats from "./components/AdminStats";
import AdminQuickActions from "./components/AdminQuickActions";
import Button from "../../components/ui/Button";

export const dynamic = "force-dynamic";
const SHOW_SEO_FIELDS = false;

const AdminClientPanel = dynamicImport(() => import("./components/AdminClientPanel"), { ssr: false });
const AdminProductFormPanel = dynamicImport(() => import("./components/AdminProductFormPanel"), {
  ssr: false
});
const AdminProductListPanel = dynamicImport(() => import("./components/AdminProductListPanel"), {
  ssr: false
});
const AdminUsersPanel = dynamicImport(() => import("./components/AdminUsersPanel"), { ssr: false });
const AdminWarrantyPanel = dynamicImport(() => import("./components/AdminWarrantyPanel"), {
  ssr: false
});
const AdminSupportPanel = dynamicImport(() => import("./components/AdminSupportPanel"), { ssr: false });
const AdminFeedbackPanel = dynamicImport(() => import("./components/AdminFeedbackPanel"), {
  ssr: false
});
const AdminUserDrawer = dynamicImport(() => import("./components/AdminUserDrawer"), { ssr: false });

const emptyProduct = {
  id: "",
  name: "",
  category: "",
  slug: "",
  metaTitle: "",
  metaDescription: "",
  clientPrice: "",
  keywords: [],
  images: [],
  imageAlts: [],
  shortSpecs: [],
  features: [],
  specs: {},
  fullDetails: ""
};

const labelClass = "text-xs uppercase tracking-wide text-slate-500";
const inputClass = "input";

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [adminRole, setAdminRole] = useState("");
  const [roleLoading, setRoleLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [specsText, setSpecsText] = useState("{}");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPassword, setClientPassword] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientContact, setClientContact] = useState("");
  const [clientContactEmail, setClientContactEmail] = useState("");
  const [clientHospital, setClientHospital] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [clientPhotoUrl, setClientPhotoUrl] = useState("");
  const [clientStatus, setClientStatus] = useState("");
  const [clientLoading, setClientLoading] = useState(false);
  const [showClientForm, setShowClientForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showProductList, setShowProductList] = useState(false);
  const [productQuery, setProductQuery] = useState("");
  const [productPage, setProductPage] = useState(1);
  const productsPerPage = 8;
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [showUserList, setShowUserList] = useState(false);
  const [editingUserId, setEditingUserId] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState("all");
  const [userPage, setUserPage] = useState(1);
  const usersPerPage = 8;
  const [activeUser, setActiveUser] = useState(null);
  const [warranties, setWarranties] = useState([]);
  const [warrantyForm, setWarrantyForm] = useState({
    clientId: "",
    productName: "",
    serialNumber: "",
    purchaseDate: "",
    warrantyStart: "",
    warrantyEnd: "",
    status: "active",
    ticketNumber: "",
    notes: ""
  });
  const [showWarranty, setShowWarranty] = useState(false);
  const [tickets, setTickets] = useState([]);
  const [showSupport, setShowSupport] = useState(false);
  const [feedbackItems, setFeedbackItems] = useState([]);
  const [showFeedback, setShowFeedback] = useState(false);

  const autoFillSeo = () => {
    const name = form.name || "";
    const category = form.category || "Product";

    const generateSlug = (value) => {
      if (!value) return "";
      return value
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
    };

    const generateMetaTitle = () => {
      if (!name || !category) return "";
      return `${name} | ${category} – Biozaz`;
    };

    const generateMetaDescription = () => {
      const source = (form.fullDetails || "").trim() || (form.shortSpecs || []).join(", ");
      if (!source) return "";
      let desc = `${name}: ${source}`;
      if (desc.length > 155) desc = `${desc.slice(0, 152)}...`;
      return desc;
    };

    const specsKeys = (() => {
      try {
        return specsText ? Object.keys(JSON.parse(specsText)) : [];
      } catch {
        return [];
      }
    })();

    const generateKeywords = () => {
      const raw = [
        ...(form.shortSpecs || []),
        ...(form.features || []),
        ...specsKeys,
        name,
        category
      ];
      const unique = [...new Set(raw.map((k) => String(k).trim()).filter(Boolean))];
      return unique.slice(0, 15);
    };

    const generateImageAlts = () => {
      const images = form.images || [];
      if (!images.length) return [];
      return images.map((_, i) => {
        const feature = form.features?.[i] || "";
        return `${name}${feature ? " – " + feature : ` image ${i + 1}`}`;
      });
    };

    const slug = form.slug || generateSlug(name);
    const metaTitle = form.metaTitle || generateMetaTitle();
    const metaDescription = form.metaDescription || generateMetaDescription();
    const keywords = form.keywords?.length ? form.keywords : generateKeywords();
    const imageAlts = form.imageAlts?.length ? form.imageAlts : generateImageAlts();

    setForm((prev) => ({
      ...prev,
      slug,
      metaTitle,
      metaDescription,
      keywords,
      imageAlts
    }));
  };

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const loadRole = async () => {
      if (!session?.access_token) {
        setAdminRole("");
        return;
      }
      setRoleLoading(true);
      const res = await fetch("/api/client-profile", {
        headers: { Authorization: `Bearer ${session.access_token}` },
        cache: "no-store"
      });
      const json = await res.json();
      setAdminRole(json?.data?.role || "");
      setRoleLoading(false);
    };
    loadRole();
  }, [session]);

  const normalizeForm = (p) => ({
    ...p,
    metaTitle: p.metaTitle ?? p.meta_title ?? "",
    metaDescription: p.metaDescription ?? p.meta_description ?? "",
    clientPrice: p.clientPrice ?? p.client_price ?? "",
    imageAlts: p.imageAlts ?? p.image_alts ?? [],
    shortSpecs: p.shortSpecs ?? p.short_specs ?? [],
    features: p.features ?? p.features ?? [],
    keywords: p.keywords ?? p.keywords ?? [],
    fullDetails: p.fullDetails ?? p.full_details ?? "",
    images: p.images ?? []
  });

  const loadProducts = async () => {
    if (!session?.access_token) return;
    const res = await fetch("/api/products", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store"
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      setError(json.error || "Failed to load products.");
      return;
    }
    setProducts((json.data || []).map(normalizeForm));
  };

  const loadUsers = async () => {
    if (!session?.access_token) return;
    setUsersLoading(true);
    setUsersError("");
    const res = await fetch("/api/admin-users", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store"
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      setUsersError(json.error || "Failed to load users.");
      setUsersLoading(false);
      return;
    }
    setUsers(json.data || []);
    setUsersLoading(false);
  };

  const loadWarranties = async () => {
    if (!session?.access_token) return;
    const res = await fetch("/api/warranties", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store"
    });
    const json = await res.json();
    setWarranties(json.data || []);
  };

  const loadSupportTickets = async () => {
    if (!session?.access_token) return;
    const res = await fetch("/api/support", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store"
    });
    const json = await res.json();
    setTickets(json.data || []);
  };

  const loadFeedback = async () => {
    if (!session?.access_token) return;
    const res = await fetch("/api/feedback", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store"
    });
    const json = await res.json();
    setFeedbackItems(json.data || []);
  };

  useEffect(() => {
    if (session) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadProducts();
      loadUsers();
      loadWarranties();
      loadSupportTickets();
      loadFeedback();
    }
  }, [session]);

  useEffect(() => {
    if (showUserList) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadUsers();
    }
  }, [showUserList]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (showWarranty) loadWarranties();
  }, [showWarranty]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (showSupport) loadSupportTickets();
  }, [showSupport]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (showFeedback) loadFeedback();
  }, [showFeedback]);

  const login = async (e) => {
    e.preventDefault();
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  useEffect(() => {
    if (session === null) return;
    if (!session) {
      window.location.href = "/";
    }
  }, [session]);

  const saveProduct = async () => {
    if (!session?.access_token) return;
    setLoading(true);
    setError("");
    let specsParsed = {};
    try {
      specsParsed = specsText ? JSON.parse(specsText) : {};
    } catch (e) {
      setError("Specs must be valid JSON.");
      setLoading(false);
      return;
    }

    const payload = {
      ...form,
      specs: specsParsed,
      keywords: Array.isArray(form.keywords) ? form.keywords : [],
      images: Array.isArray(form.images) ? form.images : [],
      imageAlts: Array.isArray(form.imageAlts) ? form.imageAlts : [],
      shortSpecs: Array.isArray(form.shortSpecs) ? form.shortSpecs : [],
      features: Array.isArray(form.features) ? form.features : []
    };

    const method = form.id ? "PUT" : "POST";
    const res = await fetch("/api/products", {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (json.error) {
      setError(json.error);
      setLoading(false);
      return;
    }
    setForm(emptyProduct);
    setSpecsText("{}");
    await loadProducts();
    setLoading(false);
  };

  const createClientUser = async (e) => {
    e.preventDefault();
    if (!session?.access_token) return;
    setClientStatus("");
    setClientLoading(true);
    setEditingUserId("");

    if (
      !clientEmail ||
      !clientPassword ||
      !clientName ||
      !clientContact ||
      !clientContactEmail ||
      !clientHospital ||
      !clientAddress
    ) {
      setClientStatus(
        "Name, contact, contact email, hospital name, address, email, and password are required."
      );
      setClientLoading(false);
      return;
    }

    const res = await fetch("/api/admin-users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        email: clientEmail,
        password: clientPassword,
        name: clientName,
        contact: clientContact,
        contactEmail: clientContactEmail,
        hospitalName: clientHospital,
        address: clientAddress,
        photoUrl: clientPhotoUrl
      })
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      setClientStatus(json.error || "Failed to create client user.");
      setClientLoading(false);
      return;
    }

    setClientStatus(`Created client user ${json.data?.email || clientEmail}.`);
    setClientEmail("");
    setClientPassword("");
    setClientName("");
    setClientContact("");
    setClientContactEmail("");
    setClientHospital("");
    setClientAddress("");
    setClientPhotoUrl("");
    setClientLoading(false);
    await loadUsers();
  };

  const deleteProduct = async (id) => {
    if (!session?.access_token) return;
    setLoading(true);
    await fetch(`/api/products?id=${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${session.access_token}` }
    });
    await loadProducts();
    setLoading(false);
  };

  const handleEditProduct = (p) => {
    const normalized = normalizeForm(p);
    setForm(normalized);
    setSpecsText(JSON.stringify(normalized.specs || {}, null, 2));
    setShowProductForm(true);
  };

  const startEditUser = (user) => {
    setEditingUserId(user.id);
    setClientStatus("");
    setClientEmail(user.email || "");
    setClientPassword("");
    setClientName(user.name || "");
    setClientContact(user.contact || "");
    setClientContactEmail(user.contactEmail || "");
    setClientHospital(user.hospitalName || "");
    setClientAddress(user.address || "");
    setClientPhotoUrl(user.photoUrl || "");
    setShowClientForm(true);
  };

  const updateUser = async (e) => {
    e.preventDefault();
    if (!session?.access_token || !editingUserId) return;
    setClientStatus("");
    setClientLoading(true);

    if (
      !clientEmail ||
      !clientName ||
      !clientContact ||
      !clientContactEmail ||
      !clientHospital ||
      !clientAddress
    ) {
      setClientStatus(
        "Name, contact, contact email, hospital name, address, and email are required."
      );
      setClientLoading(false);
      return;
    }

    const res = await fetch("/api/admin-users", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        id: editingUserId,
        email: clientEmail,
        password: clientPassword || undefined,
        name: clientName,
        contact: clientContact,
        contactEmail: clientContactEmail,
        hospitalName: clientHospital,
        address: clientAddress,
        photoUrl: clientPhotoUrl
      })
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      setClientStatus(json.error || "Failed to update user.");
      setClientLoading(false);
      return;
    }

    setClientStatus("User updated.");
    setClientPassword("");
    setClientLoading(false);
    setEditingUserId("");
    await loadUsers();
  };

  const toggleSuspendUser = async (user) => {
    if (!session?.access_token) return;
    const res = await fetch("/api/admin-users", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ id: user.id, suspended: !user.bannedUntil })
    });
    if (res.ok) {
      await loadUsers();
    }
  };

  const deleteUser = async (user) => {
    if (!session?.access_token) return;
    if (!confirm(`Delete ${user.email}? This cannot be undone.`)) return;
    const res = await fetch(`/api/admin-users?id=${user.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${session.access_token}` }
    });
    if (res.ok) {
      await loadUsers();
    }
  };

  const submitWarranty = async (e) => {
    e.preventDefault();
    if (!session?.access_token) return;
    const res = await fetch("/api/warranties", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify(warrantyForm)
    });
    const json = await res.json();
    if (!res.ok || json.error) return;
    setWarrantyForm({
      clientId: "",
      productName: "",
      serialNumber: "",
      purchaseDate: "",
      warrantyStart: "",
      warrantyEnd: "",
      status: "active",
      ticketNumber: "",
      notes: ""
    });
    await loadWarranties();
  };

  const updateTicketStatus = async (id, status) => {
    if (!session?.access_token) return;
    await fetch("/api/support", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({ id, status })
    });
    await loadSupportTickets();
  };

  const openPanel = (panel) => {
    setShowClientForm(panel === "client");
    setShowProductForm(panel === "productForm");
    setShowProductList(panel === "productList");
    setShowUserList(panel === "users");
    setShowWarranty(panel === "warranty");
    setShowSupport(panel === "support");
    setShowFeedback(panel === "feedback");
  };

  const activePanel = showClientForm
    ? "client"
    : showProductForm
      ? "productForm"
      : showProductList
        ? "productList"
        : showUserList
          ? "users"
          : showWarranty
            ? "warranty"
            : showSupport
              ? "support"
              : showFeedback
                ? "feedback"
          : "dashboard";

  const filteredUsers = users.filter((u) => {
    const matchesQuery =
      !userQuery ||
      [u.name, u.email, u.hospitalName, u.contact]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(userQuery.toLowerCase());
    const matchesStatus =
      userStatusFilter === "all" ||
      (userStatusFilter === "active" && !u.bannedUntil) ||
      (userStatusFilter === "suspended" && u.bannedUntil);
    return matchesQuery && matchesStatus;
  });

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage));
  const pagedUsers = filteredUsers.slice(
    (userPage - 1) * usersPerPage,
    userPage * usersPerPage
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUserPage(1);
  }, [userQuery, userStatusFilter]);

  const filteredProducts = products.filter((p) => {
    if (!productQuery) return true;
    const hay = [p.name, p.category, p.slug].filter(Boolean).join(" ").toLowerCase();
    return hay.includes(productQuery.toLowerCase());
  });
  const totalProductPages = Math.max(1, Math.ceil(filteredProducts.length / productsPerPage));
  const pagedProducts = filteredProducts.slice(
    (productPage - 1) * productsPerPage,
    productPage * productsPerPage
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProductPage(1);
  }, [productQuery]);

  if (!supabase) {
    return (
      <section className="pt-[120px] px-4 max-w-4xl mx-auto">
        <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-lg">
          Admin is unavailable because Supabase environment variables are missing.
          Please set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in
          your deploy environment.
        </div>
      </section>
    );
  }

  const handleUpload = async (file) => {
    if (!file) return;
    const validation = validateImageFile(file);
    if (!validation.ok) {
      setError(validation.error);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const filePath = buildImagePath("products", validation.extension);
      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, file, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        setError(uploadError.message);
        setLoading(false);
        return;
      }

      const { data } = supabase.storage.from("product-images").getPublicUrl(filePath);
      const url = data.publicUrl;
      setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
    } catch (e) {
      setError("Upload failed.");
    }
    setLoading(false);
  };

  const handleClientPhotoUpload = async (file) => {
    if (!file) return;
    const validation = validateImageFile(file);
    if (!validation.ok) {
      setClientStatus(validation.error);
      return;
    }
    setClientLoading(true);
    setClientStatus("");
    try {
      const filePath = buildImagePath("clients/admin", validation.extension);
      const { error: uploadError } = await supabase.storage
        .from("client-photos")
        .upload(filePath, file, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        setClientStatus(uploadError.message);
        setClientLoading(false);
        return;
      }

      const { data } = supabase.storage.from("client-photos").getPublicUrl(filePath);
      const url = data.publicUrl;
      setClientPhotoUrl(url);
      setClientStatus("Client photo uploaded.");
    } catch (e) {
      setClientStatus("Client photo upload failed.");
    }
    setClientLoading(false);
  };

  if (!session) {
    return (
      <div className="max-w-md mx-auto py-20 px-4">
        <h1 className="text-3xl font-bold mb-2 text-slate-900">Admin Login</h1>
        <p className="text-slate-600 mb-6">
          Sign in to manage products, client accounts, warranties and support.
        </p>
        <form onSubmit={login} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button className="w-full">
            Sign In
          </Button>
          {error && <p className="text-red-600 text-sm">{error}</p>}
        </form>
      </div>
    );
  }

  const isAdmin = adminRole === "admin";

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto py-20 px-4">
        <h1 className="text-3xl font-bold mb-4 text-slate-900">Admin Access</h1>
        <p className="text-slate-600 mb-6">
          {roleLoading
            ? "Checking admin permissions..."
            : "This account is not authorized to access the admin panel."}
        </p>
        <Button variant="secondary" className="w-full" onClick={logout}>
          Sign Out
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-teal-50">
      <section className="max-w-6xl mx-auto pt-24 pb-20 px-4">
      <AdminHeader onLogout={logout} />

      <div className="flex flex-row gap-6">
        <AdminSidebar activePanel={activePanel} openPanel={openPanel} />

        <div className="flex-1">
          <AdminStats
            email={session.user?.email}
            usersCount={users.length}
            productsCount={products.length}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-8">
          <AdminQuickActions openPanel={openPanel} />

          {showClientForm && (
            <AdminClientPanel
              activePanel={activePanel}
              openPanel={openPanel}
              onClose={() => setShowClientForm(false)}
              editingUserId={editingUserId}
              updateUser={updateUser}
              createClientUser={createClientUser}
              labelClass={labelClass}
              inputClass={inputClass}
              clientName={clientName}
              setClientName={setClientName}
              clientContact={clientContact}
              setClientContact={setClientContact}
              clientContactEmail={clientContactEmail}
              setClientContactEmail={setClientContactEmail}
              clientHospital={clientHospital}
              setClientHospital={setClientHospital}
              clientAddress={clientAddress}
              setClientAddress={setClientAddress}
              clientEmail={clientEmail}
              setClientEmail={setClientEmail}
              clientPassword={clientPassword}
              setClientPassword={setClientPassword}
              clientLoading={clientLoading}
              clientStatus={clientStatus}
              handleClientPhotoUpload={handleClientPhotoUpload}
            />
          )}

          {showProductForm && (
            <AdminProductFormPanel
              activePanel={activePanel}
              openPanel={openPanel}
              onClose={() => setShowProductForm(false)}
              form={form}
              setForm={setForm}
              specsText={specsText}
              setSpecsText={setSpecsText}
              inputClass={inputClass}
              labelClass={labelClass}
              saveProduct={saveProduct}
              handleUpload={handleUpload}
              autoFillSeo={autoFillSeo}
              SHOW_SEO_FIELDS={SHOW_SEO_FIELDS}
              slugify={slugify}
              loading={loading}
              error={error}
            />
          )}
        </div>

        {showProductList && (
          <AdminProductListPanel
            activePanel={activePanel}
            openPanel={openPanel}
            onClose={() => setShowProductList(false)}
            inputClass={inputClass}
            productQuery={productQuery}
            setProductQuery={setProductQuery}
            pagedProducts={pagedProducts}
            deleteProduct={deleteProduct}
            handleEditProduct={handleEditProduct}
            loading={loading}
            productPage={productPage}
            totalProductPages={totalProductPages}
            setProductPage={setProductPage}
          />
        )}
        {showUserList && (
          <AdminUsersPanel
            activePanel={activePanel}
            openPanel={openPanel}
            onClose={() => setShowUserList(false)}
            onRefresh={loadUsers}
            inputClass={inputClass}
            usersError={usersError}
            usersLoading={usersLoading}
            filteredUsers={filteredUsers}
            pagedUsers={pagedUsers}
            userQuery={userQuery}
            setUserQuery={setUserQuery}
            userStatusFilter={userStatusFilter}
            setUserStatusFilter={setUserStatusFilter}
            userPage={userPage}
            totalUserPages={totalUserPages}
            setUserPage={setUserPage}
            setActiveUser={setActiveUser}
            startEditUser={startEditUser}
            toggleSuspendUser={toggleSuspendUser}
            deleteUser={deleteUser}
          />
        )}
        {showWarranty && (
          <AdminWarrantyPanel
            activePanel={activePanel}
            openPanel={openPanel}
            onClose={() => setShowWarranty(false)}
            inputClass={inputClass}
            warrantyForm={warrantyForm}
            setWarrantyForm={setWarrantyForm}
            users={users}
            submitWarranty={submitWarranty}
            warranties={warranties}
          />
        )}
        {showSupport && (
          <AdminSupportPanel
            activePanel={activePanel}
            openPanel={openPanel}
            onClose={() => setShowSupport(false)}
            inputClass={inputClass}
            tickets={tickets}
            updateTicketStatus={updateTicketStatus}
          />
        )}
        {showFeedback && (
          <AdminFeedbackPanel
            activePanel={activePanel}
            openPanel={openPanel}
            onClose={() => setShowFeedback(false)}
            feedbackItems={feedbackItems}
          />
        )}
        {activeUser && (
          <AdminUserDrawer
            activeUser={activeUser}
            onClose={() => setActiveUser(null)}
            startEditUser={startEditUser}
            toggleSuspendUser={toggleSuspendUser}
            deleteUser={deleteUser}
          />
        )}
          </div>
        </div>
      </div>
      </section>
    </div>
  );
}
