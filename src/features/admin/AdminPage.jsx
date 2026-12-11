"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamicImport from "next/dynamic";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { signIn, signOut, useAuthUser } from "../../lib/useAuth";
import { slugify } from "../../utils/slugify";
import { uploadImage, validateImageFile } from "../../lib/uploads";
import AdminShell from "./components/AdminShell";
import AdminDashboard from "./components/AdminDashboard";
import AdminEnquiriesPanel from "./components/AdminEnquiriesPanel";
import AdminConfirmDialog from "./components/AdminConfirmDialog";
import { AdminToasts, useAdminToasts } from "./components/AdminToasts";
import { getAdminPanelMeta } from "./components/adminNav";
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

const emptyWarranty = {
  clientId: "",
  productName: "",
  serialNumber: "",
  purchaseDate: "",
  warrantyStart: "",
  warrantyEnd: "",
  status: "active",
  ticketNumber: "",
  notes: ""
};

const labelClass = "admin-label";
const inputClass = "admin-input";

const dateValue = (item) => {
  const raw = item?.updated_at || item?.created_at;
  const time = raw ? new Date(raw).getTime() : 0;
  return Number.isNaN(time) ? 0 : time;
};

const normalizeForm = (product) => ({
  ...product,
  metaTitle: product.metaTitle ?? product.meta_title ?? "",
  metaDescription: product.metaDescription ?? product.meta_description ?? "",
  clientPrice: product.clientPrice ?? product.client_price ?? "",
  imageAlts: product.imageAlts ?? product.image_alts ?? [],
  shortSpecs: product.shortSpecs ?? product.short_specs ?? [],
  features: product.features ?? [],
  keywords: product.keywords ?? [],
  fullDetails: product.fullDetails ?? product.full_details ?? "",
  images: product.images ?? []
});

export default function AdminPage() {
  const { user, loading: authLoading, refresh } = useAuthUser();
  const { toasts, push, dismiss } = useAdminToasts();

  const [adminRole, setAdminRole] = useState("");
  const [profile, setProfile] = useState(null);
  const [roleLoading, setRoleLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [products, setProducts] = useState([]);
  const [productsError, setProductsError] = useState("");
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
  const [editingUserId, setEditingUserId] = useState("");

  const [activePanel, setActivePanel] = useState("dashboard");
  const [productQuery, setProductQuery] = useState("");
  const [productCategory, setProductCategory] = useState("all");
  const [productSort, setProductSort] = useState("updated-desc");
  const [productPage, setProductPage] = useState(1);
  const productsPerPage = 8;

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [userQuery, setUserQuery] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState("all");
  const [userSort, setUserSort] = useState("name-asc");
  const [userPage, setUserPage] = useState(1);
  const usersPerPage = 8;
  const [activeUser, setActiveUser] = useState(null);

  const [warranties, setWarranties] = useState([]);
  const [warrantiesError, setWarrantiesError] = useState("");
  const [warrantyForm, setWarrantyForm] = useState(emptyWarranty);
  const [warrantyLoading, setWarrantyLoading] = useState(false);

  const [tickets, setTickets] = useState([]);
  const [ticketsError, setTicketsError] = useState("");
  const [supportLoading, setSupportLoading] = useState(false);

  const [feedbackItems, setFeedbackItems] = useState([]);
  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  const [enquiries, setEnquiries] = useState([]);
  const [enquiriesState, setEnquiriesState] = useState("loading");

  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");
  const [confirmState, setConfirmState] = useState(null);

  const roleRequest = useRef(0);

  const isAdmin = adminRole === "admin";

  const loadProducts = useCallback(async () => {
    if (!user) return false;
    setProductsError("");
    try {
      const response = await fetch("/api/products", { cache: "no-store" });
      const json = await response.json();
      if (!response.ok || json.error) {
        setProductsError(json.error || "Failed to load products.");
        return false;
      }
      setProducts((json.data || []).map(normalizeForm));
      return true;
    } catch {
      setProductsError("Failed to load products. Check your connection and try again.");
      return false;
    }
  }, [user]);

  const loadUsers = useCallback(async () => {
    if (!user) return false;
    setUsersLoading(true);
    setUsersError("");
    try {
      const response = await fetch("/api/admin-users", { cache: "no-store" });
      const json = await response.json();
      if (!response.ok || json.error) {
        setUsersError(json.error || "Failed to load users.");
        return false;
      }
      setUsers(json.data || []);
      return true;
    } catch {
      setUsersError("Failed to load users. Check your connection and try again.");
      return false;
    } finally {
      setUsersLoading(false);
    }
  }, [user]);

  const loadWarranties = useCallback(async () => {
    if (!user) return false;
    setWarrantyLoading(true);
    setWarrantiesError("");
    try {
      const response = await fetch("/api/warranties", { cache: "no-store" });
      const json = await response.json();
      if (!response.ok || json.error) {
        setWarrantiesError(json.error || "Failed to load warranties.");
        return false;
      }
      setWarranties(json.data || []);
      return true;
    } catch {
      setWarrantiesError("Failed to load warranties. Check your connection and try again.");
      return false;
    } finally {
      setWarrantyLoading(false);
    }
  }, [user]);

  const loadSupportTickets = useCallback(async () => {
    if (!user) return false;
    setSupportLoading(true);
    setTicketsError("");
    try {
      const response = await fetch("/api/support", { cache: "no-store" });
      const json = await response.json();
      if (!response.ok || json.error) {
        setTicketsError(json.error || "Failed to load support tickets.");
        return false;
      }
      setTickets(json.data || []);
      return true;
    } catch {
      setTicketsError("Failed to load support tickets. Check your connection and try again.");
      return false;
    } finally {
      setSupportLoading(false);
    }
  }, [user]);

  const loadFeedback = useCallback(async () => {
    if (!user) return false;
    setFeedbackLoading(true);
    setFeedbackError("");
    try {
      const response = await fetch("/api/feedback", { cache: "no-store" });
      const json = await response.json();
      if (!response.ok || json.error) {
        setFeedbackError(json.error || "Failed to load feedback.");
        return false;
      }
      setFeedbackItems(json.data || []);
      return true;
    } catch {
      setFeedbackError("Failed to load feedback. Check your connection and try again.");
      return false;
    } finally {
      setFeedbackLoading(false);
    }
  }, [user]);

  const loadEnquiries = useCallback(async () => {
    if (!user) return false;
    setEnquiriesState((current) => (current === "ready" ? current : "loading"));
    try {
      const response = await fetch("/api/enquiries", { cache: "no-store" });
      const json = await response.json().catch(() => ({}));
      if (response.status === 503) {
        setEnquiriesState("unavailable");
        setEnquiries([]);
        return false;
      }
      if (!response.ok || json.error) {
        setEnquiriesState("error");
        return false;
      }
      setEnquiries(json.data || []);
      setEnquiriesState("ready");
      return true;
    } catch {
      setEnquiriesState("error");
      return false;
    }
  }, [user]);

  useEffect(() => {
    const request = ++roleRequest.current;
    if (!user) {
      setAdminRole("");
      setProfile(null);
      setRoleLoading(false);
      return;
    }
    setRoleLoading(true);
    const loadRole = async () => {
      try {
        const response = await fetch("/api/client-profile", { cache: "no-store" });
        const json = await response.json().catch(() => ({}));
        if (request !== roleRequest.current) return;
        setProfile(json?.data || null);
        setAdminRole(json?.data?.role || "client");
      } catch {
        if (request === roleRequest.current) setAdminRole("client");
      } finally {
        if (request === roleRequest.current) setRoleLoading(false);
      }
    };
    loadRole();
  }, [user]);

  useEffect(() => {
    if (!user || !isAdmin) return undefined;
    let cancelled = false;
    setDashboardLoading(true);
    const loadAll = async () => {
      await Promise.all([
        loadProducts(),
        loadUsers(),
        loadWarranties(),
        loadSupportTickets(),
        loadFeedback(),
        loadEnquiries()
      ]);
      if (cancelled) return;
      setDashboardLoading(false);
      setLastUpdated(new Date().toISOString());
    };
    loadAll();
    return () => {
      cancelled = true;
    };
  }, [user, isAdmin, loadProducts, loadUsers, loadWarranties, loadSupportTickets, loadFeedback, loadEnquiries]);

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
      if (!name) return "";
      return category ? `${name} | ${category}` : name;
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
      const unique = [...new Set(raw.map((key) => String(key).trim()).filter(Boolean))];
      return unique.slice(0, 15);
    };

    const generateImageAlts = () => {
      const images = form.images || [];
      if (!images.length) return [];
      return images.map((_, index) => {
        const feature = form.features?.[index] || "";
        return `${name}${feature ? " – " + feature : ` image ${index + 1}`}`;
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

  const requestConfirm = (options) => setConfirmState({ ...options, open: true });

  const clearClientForm = () => {
    setEditingUserId("");
    setClientEmail("");
    setClientPassword("");
    setClientName("");
    setClientContact("");
    setClientContactEmail("");
    setClientHospital("");
    setClientAddress("");
    setClientPhotoUrl("");
    setClientStatus("");
  };

  const login = async (event) => {
    event.preventDefault();
    setError("");
    const result = await signIn(email, password, "", "admin");
    if (!result.ok) {
      setError(result.error || "Sign in failed.");
      return;
    }
    await refresh();
  };

  const logout = async () => {
    await signOut();
    window.location.href = "/";
  };

  const saveProduct = async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    let specsParsed = {};
    try {
      specsParsed = specsText ? JSON.parse(specsText) : {};
    } catch {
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
    try {
      const response = await fetch("/api/products", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.error) {
        setError(json.error || "The product could not be saved.");
        push(json.error || "The product could not be saved.", "error", "Save failed");
        return;
      }
      setForm(emptyProduct);
      setSpecsText("{}");
      await loadProducts();
      push(form.id ? "Product updated successfully." : "Product created successfully.", "success");
    } catch {
      const message = "The product could not be saved. Check your connection and try again.";
      setError(message);
      push(message, "error", "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const createClientUser = async (event) => {
    event.preventDefault();
    if (!user) return;
    setClientStatus("");
    setClientLoading(true);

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

    try {
      const response = await fetch("/api/admin-users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.error) {
        setClientStatus(json.error || "Failed to create client user.");
        push(json.error || "Failed to create client user.", "error", "Could not create client");
        return;
      }
      const createdEmail = json.data?.email || clientEmail;
      setClientStatus(`Created client user ${createdEmail}.`);
      push(`Client account created for ${createdEmail}.`, "success", "Client created");
      setClientEmail("");
      setClientPassword("");
      setClientName("");
      setClientContact("");
      setClientContactEmail("");
      setClientHospital("");
      setClientAddress("");
      setClientPhotoUrl("");
      await loadUsers();
    } catch {
      setClientStatus("Failed to create client user. Check your connection and try again.");
    } finally {
      setClientLoading(false);
    }
  };

  const deleteProduct = async (id) => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/products?id=${id}`, { method: "DELETE" });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.error) {
        push(json.error || "The product could not be deleted.", "error", "Delete failed");
        return;
      }
      await loadProducts();
      push("Product deleted from the catalogue.", "success");    } catch {
      push("The product could not be deleted. Check your connection.", "error", "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = (product) => {
    const normalized = normalizeForm(product);
    setForm(normalized);
    setSpecsText(JSON.stringify(normalized.specs || {}, null, 2));
    setActivePanel("productForm");
  };

  const onAddProduct = () => {
    setForm(emptyProduct);
    setSpecsText("{}");
    setError("");
    setActivePanel("productForm");
  };

  const startEditUser = (target) => {
    setEditingUserId(target.id);
    setClientStatus("");
    setClientEmail(target.email || "");
    setClientPassword("");
    setClientName(target.name || "");
    setClientContact(target.contact || "");
    setClientContactEmail(target.contactEmail || "");
    setClientHospital(target.hospitalName || "");
    setClientAddress(target.address || "");
    setClientPhotoUrl(target.photoUrl || "");
    setActivePanel("client");
  };

  const updateUser = async (event) => {
    event.preventDefault();
    if (!user || !editingUserId) return;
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

    try {
      const response = await fetch("/api/admin-users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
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
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.error) {
        setClientStatus(json.error || "Failed to update user.");
        push(json.error || "Failed to update user.", "error", "Update failed");
        return;
      }
      setClientStatus("User updated.");
      push("Client profile updated.", "success");
      setClientPassword("");
      setEditingUserId("");
      await loadUsers();
    } catch {
      setClientStatus("Failed to update user. Check your connection and try again.");
    } finally {
      setClientLoading(false);
    }
  };

  const toggleSuspendUser = async (target) => {
    if (!target) return;
    try {
      const response = await fetch("/api/admin-users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: target.id, suspended: !target.bannedUntil })
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.error) {
        setUsersError(json.error || "Failed to update user.");
        push(json.error || "Failed to update user.", "error", "Update failed");
        return;
      }
      await loadUsers();
      push(
        target.bannedUntil ? "User unsuspended." : "User suspended.",
        "success",
        "Account updated"
      );
    } catch {
      setUsersError("Failed to update user. Check your connection and try again.");
    }
  };

  const deleteUser = async (target) => {
    if (!target) return;
    try {
      const response = await fetch(`/api/admin-users?id=${target.id}`, { method: "DELETE" });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.error) {
        setUsersError(json.error || "Failed to delete user.");
        push(json.error || "Failed to delete user.", "error", "Delete failed");
        return;
      }
      setActiveUser(null);
      await loadUsers();
      push("User account deleted.", "success");
    } catch {
      setUsersError("Failed to delete user. Check your connection and try again.");
    }
  };

  const submitWarranty = async (event) => {
    event.preventDefault();
    if (!user) return { ok: false, error: "You are not signed in." };
    try {
      const response = await fetch("/api/warranties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(warrantyForm)
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.error) {
        return { ok: false, error: json.error || "The warranty could not be saved." };
      }
      setWarrantyForm(emptyWarranty);
      await loadWarranties();
      push("Warranty registered and the client notification flow has run.", "success", "Warranty added");
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "The warranty could not be saved. Check your connection and try again."
      };
    }
  };

  const updateTicketStatus = async (id, status) => {
    if (!user) return;
    try {
      const response = await fetch("/api/support", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status })
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || json.error) {
        push(json.error || "The ticket status could not be updated.", "error", "Update failed");
        return;
      }
      await loadSupportTickets();
      push("Ticket status updated.", "success");
    } catch {
      push("The ticket status could not be updated. Check your connection.", "error", "Update failed");
    }
  };

  const openPanel = (panel) => {
    setActivePanel(panel);
    if (panel === "client") clearClientForm();
    if (panel === "productForm") {
      setForm(emptyProduct);
      setSpecsText("{}");
      setError("");
    }
    if (panel === "users") loadUsers();
    if (panel === "warranty") loadWarranties();
    if (panel === "support") loadSupportTickets();
    if (panel === "feedback") loadFeedback();
    if (panel === "enquiries") loadEnquiries();
    if (panel === "productList") loadProducts();
  };

  const refreshDashboard = async () => {
    setRefreshing(true);
    await Promise.all([
      loadProducts(),
      loadUsers(),
      loadWarranties(),
      loadSupportTickets(),
      loadFeedback(),
      loadEnquiries()
    ]);
    setRefreshing(false);
    setLastUpdated(new Date().toISOString());
    push("Dashboard data refreshed.", "success", "Up to date");
  };

  const filteredUsers = useMemo(() => {
    const term = userQuery.trim().toLowerCase();
    const list = users.filter((item) => {
      const matchesQuery =
        !term ||
        [item.name, item.email, item.hospitalName, item.contact]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(term);
      const matchesStatus =
        userStatusFilter === "all" ||
        (userStatusFilter === "active" && !item.bannedUntil) ||
        (userStatusFilter === "suspended" && Boolean(item.bannedUntil));
      return matchesQuery && matchesStatus;
    });

    return list.sort((a, b) => {
      if (userSort === "name-desc") return String(b.name || "").localeCompare(String(a.name || ""));
      if (userSort === "recent-signin") {
        return new Date(b.lastSignInAt || 0).getTime() - new Date(a.lastSignInAt || 0).getTime();
      }
      if (userSort === "newest") return dateValue(b) - dateValue(a);
      return String(a.name || "").localeCompare(String(b.name || ""));
    });
  }, [users, userQuery, userStatusFilter, userSort]);

  const totalUserPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage));
  const safeUserPage = Math.min(userPage, totalUserPages);
  const pagedUsers = filteredUsers.slice(
    (safeUserPage - 1) * usersPerPage,
    safeUserPage * usersPerPage
  );

  const productCategories = useMemo(
    () =>
      Array.from(new Set(products.map((product) => String(product.category || "").trim()).filter(Boolean))).sort(
        (a, b) => a.localeCompare(b)
      ),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const term = productQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesQuery =
        !term ||
        [product.name, product.category, product.slug]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(term);
      const matchesCategory =
        productCategory === "all" || String(product.category || "") === productCategory;
      return matchesQuery && matchesCategory;
    });

    return list.sort((a, b) => {
      if (productSort === "name-asc") return String(a.name || "").localeCompare(String(b.name || ""));
      if (productSort === "name-desc") return String(b.name || "").localeCompare(String(a.name || ""));
      if (productSort === "category-asc") {
        return String(a.category || "").localeCompare(String(b.category || ""));
      }
      return dateValue(b) - dateValue(a);
    });
  }, [products, productQuery, productCategory, productSort]);

  const totalProductPages = Math.max(1, Math.ceil(filteredProducts.length / productsPerPage));
  const safeProductPage = Math.min(productPage, totalProductPages);
  const pagedProducts = filteredProducts.slice(
    (safeProductPage - 1) * productsPerPage,
    safeProductPage * productsPerPage
  );

  useEffect(() => {
    setUserPage(1);
  }, [userQuery, userStatusFilter, userSort]);

  useEffect(() => {
    setProductPage(1);
  }, [productQuery, productCategory, productSort]);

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
      const url = await uploadImage(file, { bucket: "product-images" });
      setForm((prev) => ({ ...prev, images: [...prev.images, url] }));
      push("Product image uploaded.", "success");
    } catch {
      setError("Upload failed.");
    } finally {
      setLoading(false);
    }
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
      const url = await uploadImage(file, { bucket: "client-photos", scope: "admin" });
      setClientPhotoUrl(url);
      setClientStatus("Client photo uploaded.");
    } catch {
      setClientStatus("Client photo upload failed.");
    } finally {
      setClientLoading(false);
    }
  };

  const meta = getAdminPanelMeta(activePanel);

  const badges = useMemo(() => {
    const pending = tickets.filter((ticket) => ticket.status !== "closed").length;
    const newEnquiries = enquiries.filter((enquiry) => enquiry.status === "new").length;
    return {
      support: pending || undefined,
      enquiries: newEnquiries || undefined
    };
  }, [tickets, enquiries]);

  if (authLoading) {
    return (
      <div className="admin-app flex min-h-screen items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-admin-blue shadow-admin">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold text-admin-ink">Checking your session…</p>
          <p className="text-xs text-admin-muted">Securing the administration area.</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-app flex min-h-screen items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="admin-card admin-rise p-6 sm:p-8">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-admin-blue-soft text-admin-blue">
              <LockKeyhole className="h-5 w-5" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-admin-ink">
              Admin sign in
            </h1>
            <p className="mt-1.5 text-sm leading-6 text-admin-muted">
              Sign in to manage products, client accounts, warranties and support.
            </p>
            <form onSubmit={login} className="mt-6 space-y-4">
              <div>
                <label className={labelClass} htmlFor="admin-login-email">
                  Email
                </label>
                <input
                  id="admin-login-email"
                  type="email"
                  autoComplete="email"
                  className={inputClass}
                  placeholder="admin@biozaz.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelClass} htmlFor="admin-login-password">
                  Password
                </label>
                <input
                  id="admin-login-password"
                  type="password"
                  autoComplete="current-password"
                  className={inputClass}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>
              {error ? (
                <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                  {error}
                </p>
              ) : null}
              <Button type="submit" className="min-h-[42px] w-full">
                Sign in
              </Button>
            </form>
          </div>
          <p className="mt-4 text-center text-[11px] text-slate-500">
            Authorized Biozaz administrators only. All access is logged.
          </p>
        </div>
      </div>
    );
  }

  if (roleLoading) {
    return (
      <div className="admin-app flex min-h-screen items-center justify-center px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="inline-flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-white text-admin-blue shadow-admin">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold text-admin-ink">Checking admin permissions…</p>
          <p className="text-xs text-admin-muted">This only takes a moment.</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="admin-app flex min-h-screen items-center justify-center px-4 py-12">
        <div className="admin-card admin-rise w-full max-w-md p-6 sm:p-8">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <LockKeyhole className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-admin-ink">
            Admin access required
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-admin-muted">
            This account is signed in but is not authorized to access the administration panel.
          </p>
          <Button variant="secondary" className="mt-6 min-h-[42px] w-full" onClick={logout}>
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <AdminShell
        activePanel={activePanel}
        openPanel={openPanel}
        meta={meta}
        user={user}
        profile={profile}
        onLogout={logout}
        badges={badges}
      >
        {activePanel === "dashboard" ? (
          <AdminDashboard
            user={user}
            profile={profile}
            products={products}
            users={users}
            warranties={warranties}
            tickets={tickets}
            feedbackItems={feedbackItems}
            enquiries={enquiries}
            enquiriesState={enquiriesState}
            loading={dashboardLoading}
            refreshing={refreshing}
            lastUpdated={lastUpdated}
            openPanel={openPanel}
            onRefresh={refreshDashboard}
          />
        ) : null}

        {activePanel === "productList" ? (
          <AdminProductListPanel
            products={products}
            pagedProducts={pagedProducts}
            productQuery={productQuery}
            setProductQuery={setProductQuery}
            productCategory={productCategory}
            setProductCategory={setProductCategory}
            productSort={productSort}
            setProductSort={setProductSort}
            productCategories={productCategories}
            productPage={safeProductPage}
            totalProductPages={totalProductPages}
            setProductPage={setProductPage}
            productsPerPage={productsPerPage}
            filteredCount={filteredProducts.length}
            deleteProduct={deleteProduct}
            handleEditProduct={handleEditProduct}
            requestConfirm={requestConfirm}
            loading={loading}
            onAddProduct={onAddProduct}
            onRefresh={loadProducts}
            error={productsError}
          />
        ) : null}

        {activePanel === "productForm" ? (
          <AdminProductFormPanel
            onClose={() => setActivePanel("productList")}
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
        ) : null}

        {activePanel === "users" ? (
          <AdminUsersPanel
            inputClass={inputClass}
            usersError={usersError}
            usersLoading={usersLoading}
            filteredUsers={filteredUsers}
            pagedUsers={pagedUsers}
            userQuery={userQuery}
            setUserQuery={setUserQuery}
            userStatusFilter={userStatusFilter}
            setUserStatusFilter={setUserStatusFilter}
            userSort={userSort}
            setUserSort={setUserSort}
            userPage={safeUserPage}
            totalUserPages={totalUserPages}
            setUserPage={setUserPage}
            usersPerPage={usersPerPage}
            setActiveUser={setActiveUser}
            startEditUser={startEditUser}
            toggleSuspendUser={toggleSuspendUser}
            deleteUser={deleteUser}
            requestConfirm={requestConfirm}
            onRefresh={loadUsers}
            onRegisterClient={() => {
              clearClientForm();
              setActivePanel("client");
            }}
            currentUserId={user?.id}
            adminCount={users.filter((item) => item.role === "admin").length}
          />
        ) : null}

        {activePanel === "client" ? (
          <AdminClientPanel
            onClose={() => {
              clearClientForm();
              setActivePanel("users");
            }}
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
            clientPhotoUrl={clientPhotoUrl}
            handleClientPhotoUpload={handleClientPhotoUpload}
          />
        ) : null}

        {activePanel === "warranty" ? (
          <AdminWarrantyPanel
            inputClass={inputClass}
            warrantyForm={warrantyForm}
            setWarrantyForm={setWarrantyForm}
            users={users}
            submitWarranty={submitWarranty}
            warranties={warranties}
            onRefresh={loadWarranties}
            loading={warrantyLoading}
            error={warrantiesError}
          />
        ) : null}

        {activePanel === "support" ? (
          <AdminSupportPanel
            tickets={tickets}
            users={users}
            updateTicketStatus={updateTicketStatus}
            onRefresh={loadSupportTickets}
            loading={supportLoading}
            error={ticketsError}
          />
        ) : null}

        {activePanel === "feedback" ? (
          <AdminFeedbackPanel
            feedbackItems={feedbackItems}
            loading={feedbackLoading}
            error={feedbackError}
            onRefresh={loadFeedback}
          />
        ) : null}

        {activePanel === "enquiries" ? (
          <AdminEnquiriesPanel
            enquiries={enquiries}
            state={enquiriesState}
            onRefresh={loadEnquiries}
            onRetry={loadEnquiries}
          />
        ) : null}
      </AdminShell>

      {activeUser ? (
        <AdminUserDrawer
          activeUser={activeUser}
          onClose={() => setActiveUser(null)}
          startEditUser={startEditUser}
          toggleSuspendUser={toggleSuspendUser}
          deleteUser={deleteUser}
          currentUserId={user?.id}
          adminCount={users.filter((item) => item.role === "admin").length}
          requestConfirm={requestConfirm}
        />
      ) : null}

      <AdminConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title}
        description={confirmState?.description}
        confirmLabel={confirmState?.confirmLabel}
        tone={confirmState?.tone}
        onConfirm={() => {
          const action = confirmState?.onConfirm;
          setConfirmState(null);
          action?.();
        }}
        onCancel={() => setConfirmState(null)}
      />

      <AdminToasts toasts={toasts} onDismiss={dismiss} />
    </>
  );
}
