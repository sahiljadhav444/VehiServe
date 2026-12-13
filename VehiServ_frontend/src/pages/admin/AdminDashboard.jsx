import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Wrench, Users, Building2, ShieldCheck, CheckCircle2, Clock,
  Truck, XCircle, Ban, Car, Bike, MapPin, Zap,
  BarChart3, Search, Plus, Pencil, Trash2, X, Bell,
} from "lucide-react";
import {
  listCentres, createCentre, updateCentre, deleteCentre as deleteCentreApi,
  listRegistrations, approveRegistration, rejectRegistration,
} from "@/services/serviceCenterApi";
import { listUsers, deleteUser as deleteUserApi } from "@/services/adminApi";
import { apiErrorMessage } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useBookings } from "@/hooks/use-bookings";
import { useAuth } from "@/context/AuthContext";

const statusColors = {
  Pending:      "text-amber-600 bg-amber-50 border-amber-200",
  Accepted:     "text-blue-600 bg-blue-50 border-blue-200",
  "On the Way": "text-primary bg-primary-light border-primary/20",
  Completed:    "text-emerald-600 bg-emerald-50 border-emerald-200",
  Cancelled:    "text-red-500 bg-red-50 border-red-200",
  Rejected:     "text-rose-600 bg-rose-50 border-rose-200",
};

const CentreModal = ({ centre, onSave, onClose }) => {
  const [form, setForm] = useState({
    name: centre?.name ?? "", city: centre?.city ?? "",
    address: centre?.address ?? "", phone: centre?.phone ?? "",
    rating: centre?.rating ?? 4.5, status: centre?.status ?? "approved",
  });
  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
      <div className="bg-card rounded-2xl shadow-lift border border-border w-full max-w-md p-6 animate-scale-in">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-foreground text-lg">{centre?.id ? "Edit Service Centre" : "Add Service Centre"}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          {[
            { label: "Centre Name", key: "name", placeholder: "e.g. AutoCare Pro – Andheri" },
            { label: "City", key: "city", placeholder: "e.g. Mumbai" },
            { label: "Address", key: "address", placeholder: "Full address" },
            { label: "Phone", key: "phone", placeholder: "+91 98XXX XXXXX" },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <Label className="text-sm font-medium mb-1 block">{label}</Label>
              <Input placeholder={placeholder} value={String(form[key])} onChange={(e) => set(key, e.target.value)} className="rounded-xl" />
            </div>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm font-medium mb-1 block">Rating</Label>
              <Input type="number" min={1} max={5} step={0.1} value={form.rating} onChange={(e) => set("rating", parseFloat(e.target.value) || 4.5)} className="rounded-xl" />
            </div>
            <div>
              <Label className="text-sm font-medium mb-1 block">Status</Label>
              <select value={form.status} onChange={(e) => set("status", e.target.value)} className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring">
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>
        </div>
        <div className="flex gap-2 mt-5">
          <Button variant="outline" className="flex-1 rounded-xl" onClick={onClose}>Cancel</Button>
          <Button className="flex-1 gradient-primary border-0 text-primary-foreground rounded-xl hover:opacity-90" disabled={!form.name.trim() || !form.city.trim()} onClick={() => onSave(form)}>
            {centre?.id ? "Save Changes" : "Add Centre"}
          </Button>
        </div>
      </div>
    </div>
  );
};

const DeleteModal = ({ label, onConfirm, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
    <div className="bg-card rounded-2xl shadow-lift border border-border w-full max-w-sm p-6 animate-scale-in text-center">
      <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4"><Trash2 className="w-7 h-7 text-red-500" /></div>
      <h3 className="font-display font-bold text-foreground text-lg mb-2">Delete {label}?</h3>
      <p className="text-muted-foreground text-sm mb-5">This action cannot be undone.</p>
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1 rounded-xl" onClick={onClose}>Cancel</Button>
        <Button className="flex-1 rounded-xl bg-red-500 hover:bg-red-600 border-0 text-white" onClick={onConfirm}>Delete</Button>
      </div>
    </div>
  </div>
);

const AdminDashboard = () => {
  const { user } = useAuth();
  const { bookings, error: bookingsError } = useBookings("all");
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get("tab") || "overview";
  const [activeTab, setActiveTab] = useState(tabFromUrl);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const t = searchParams.get("tab") || "overview";
    setActiveTab(t);
  }, [searchParams]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    if (tab === "overview") setSearchParams({});
    else setSearchParams({ tab });
  };

  const [centres, setCentres] = useState([]);
  const [centreModal, setCentreModal] = useState(false);
  const [deleteCentre, setDeleteCentre] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [rejectRegTarget, setRejectRegTarget] = useState(null);
  const [rejectRegReason, setRejectRegReason] = useState("");
  const [users, setUsers] = useState([]);
  const [deleteUser, setDeleteUser] = useState(null);
  const [dataError, setDataError] = useState("");

  const reloadCentres = () => listCentres().then(setCentres).catch((e) => setDataError(apiErrorMessage(e)));
  const reloadRegistrations = () => listRegistrations("all").then(setRegistrations).catch((e) => setDataError(apiErrorMessage(e)));
  const reloadUsers = () => listUsers().then(setUsers).catch((e) => setDataError(apiErrorMessage(e)));

  useEffect(() => {
    reloadCentres();
    reloadRegistrations();
    reloadUsers();
  }, []);

  const saveCentre = async (data) => {
    try {
      if (centreModal && centreModal.id) await updateCentre(centreModal.id, data);
      else await createCentre({ ...data, status: "approved", ownerName: data.ownerName || data.name, email: data.email || `${Date.now()}@vehiserve.com` });
      await reloadCentres();
      setCentreModal(false);
    } catch (e) {
      setDataError(apiErrorMessage(e, "Could not save the service centre."));
    }
  };

  const pendingRegs = registrations.filter((r) => r.status === "pending").length;
  const errorBanner = dataError || bookingsError;
  const stats = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "Pending").length,
    active: bookings.filter((b) => b.status === "Accepted" || b.status === "On the Way").length,
    completed: bookings.filter((b) => b.status === "Completed").length,
    cancelled: bookings.filter((b) => b.status === "Cancelled" || b.status === "Rejected").length,
  };

  const filteredBookings = search.trim()
    ? bookings.filter((b) => String(b.id).toLowerCase().includes(search.toLowerCase()) || (b.vehicleNumber || "").toLowerCase().includes(search.toLowerCase()) || (b.serviceName || "").toLowerCase().includes(search.toLowerCase()) || b.status.toLowerCase().includes(search.toLowerCase()))
    : bookings;

  const tabs = [
    { key: "overview", label: "Overview", Icon: BarChart3 },
    { key: "bookings", label: "All Bookings", Icon: Wrench },
    { key: "users", label: "Users", Icon: Users },
    { key: "centres", label: "Svc Centres", Icon: Building2 },
    { key: "sc-approvals", label: "SC Approvals", Icon: Bell, badge: pendingRegs },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar isLoggedIn userName={user?.name || "Admin"} userRole="ADMIN" />
      <main className="flex-1 container mx-auto px-4 py-10 max-w-5xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center shadow-card">
            <ShieldCheck className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground text-sm">Full platform control & monitoring</p>
          </div>
        </div>

        <div className="flex rounded-xl border border-border overflow-hidden mb-8 flex-wrap">
          {tabs.map(({ key, label, Icon, badge }) => (
            <button key={key} onClick={() => switchTab(key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium transition-all min-w-[80px] ${activeTab === key ? "gradient-primary text-primary-foreground" : "bg-background text-muted-foreground hover:text-foreground"}`}>
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{label}</span>
              {badge != null && badge > 0 && <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${activeTab === key ? "bg-primary-foreground/25 text-primary-foreground" : "bg-amber-100 text-amber-700"}`}>{badge}</span>}
            </button>
          ))}
        </div>

        {errorBanner && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-xl px-4 py-3 text-sm mb-6">
            {errorBanner}
          </div>
        )}

        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { label: "Total Bookings", value: stats.total, Icon: Wrench, colorClass: "text-primary", bgClass: "bg-primary-light" },
                { label: "Pending", value: stats.pending, Icon: Clock, colorClass: "text-amber-600", bgClass: "bg-amber-50" },
                { label: "Active", value: stats.active, Icon: Truck, colorClass: "text-blue-600", bgClass: "bg-blue-50" },
                { label: "Completed", value: stats.completed, Icon: CheckCircle2, colorClass: "text-emerald-600", bgClass: "bg-emerald-50" },
                { label: "Cancelled", value: stats.cancelled, Icon: XCircle, colorClass: "text-red-500", bgClass: "bg-red-50" },
              ].map((s) => (
                <div key={s.label} className={`rounded-2xl border border-border p-4 ${s.bgClass}`}>
                  <s.Icon className={`w-5 h-5 ${s.colorClass} mb-2`} />
                  <p className={`text-2xl font-bold font-display ${s.colorClass}`}>{s.value}</p>
                  <p className="text-muted-foreground text-xs mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="bg-card rounded-2xl border border-border shadow-soft p-5">
              <h2 className="font-display font-bold text-foreground mb-4">Recent Bookings</h2>
              {bookings.slice(0, 5).length === 0 ? <p className="text-muted-foreground text-sm text-center py-6">No bookings yet.</p> : (
                <div className="space-y-3">
                  {bookings.slice(0, 5).map((b) => (
                    <div key={b.id} className="flex items-center justify-between gap-3 py-2 border-b border-border last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                          {b.vehicleType === "car" ? <Car className="w-4 h-4 text-primary-foreground" /> : <Bike className="w-4 h-4 text-primary-foreground" />}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground capitalize">{b.vehicleNumber} — {b.serviceName}</p>
                          <p className="text-xs text-muted-foreground">#{b.id}</p>
                        </div>
                      </div>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${statusColors[b.status]}`}>{b.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "bookings" && (
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by ID, vehicle, service, status…" className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-input bg-background text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              </div>
            </div>
            {filteredBookings.length === 0 ? <div className="bg-card rounded-2xl border border-border shadow-soft p-12 text-center"><p className="text-muted-foreground">No bookings found.</p></div> : (
              <div className="space-y-3">
                {filteredBookings.map((b) => (
                  <div key={b.id} className="bg-card rounded-2xl border border-border shadow-soft p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                        {b.vehicleType === "car" ? <Car className="w-4 h-4 text-primary-foreground" /> : <Bike className="w-4 h-4 text-primary-foreground" />}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-sm capitalize">{b.vehicleType} {b.vehicleNumber}</p>
                        <p className="text-xs text-muted-foreground">{b.serviceName} · #{b.id}</p>
                        <p className="text-xs text-muted-foreground">{b.centre?.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      {b.isQuickService && <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-600"><Zap className="w-3 h-3" /> Quick</span>}
                      {b.paymentStatus === "Paid" ? (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">Paid</span>
                      ) : (
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground">Unpaid</span>
                      )}
                      <span className="text-xs text-muted-foreground">{b.selectedDate}</span>
                      <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${statusColors[b.status]}`}>{b.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "users" && (
          <div className="space-y-3">
            {users.map((u) => (
              <div key={u.id} className={`bg-card rounded-2xl border border-border shadow-soft p-4 flex items-center justify-between gap-4 transition-opacity `}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center shrink-0">
                    <span className="text-primary-foreground font-bold text-sm">{(u.name || "?")[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground text-sm flex items-center gap-2">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${u.role === "ADMIN" ? "bg-primary-light border-primary/20 text-primary" : u.role === "SERVICE_CENTER_ADMIN" ? "bg-blue-50 border-blue-200 text-blue-600" : "bg-secondary border-border text-muted-foreground"}`}>
                    {u.role === "SERVICE_CENTER_ADMIN" ? "SC Admin" : u.role}
                  </span>
                  <button onClick={() => setDeleteUser(u)} className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "centres" && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">{centres.length} service centre{centres.length !== 1 ? "s" : ""}</p>
              <Button size="sm" className="gradient-primary border-0 text-primary-foreground rounded-xl gap-1.5 hover:opacity-90" onClick={() => setCentreModal({})}>
                <Plus className="w-4 h-4" /> Add Centre
              </Button>
            </div>
            <div className="space-y-3">
              {centres.map((c) => (
                <div key={c.id} className="bg-card rounded-2xl border border-border shadow-soft p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-primary-light flex items-center justify-center shrink-0"><Building2 className="w-5 h-5 text-primary" /></div>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground text-sm truncate">{c.name}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" /><span className="truncate">{c.city} · ⭐ {c.rating ?? "–"}</span></p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${c.status === "approved" ? "bg-emerald-50 border border-emerald-200 text-emerald-600" : "bg-secondary border border-border text-muted-foreground"}`}>{c.status}</span>
                    <button onClick={() => setCentreModal(c)} className="w-8 h-8 rounded-lg bg-secondary hover:bg-primary-light text-muted-foreground hover:text-primary flex items-center justify-center transition-colors"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => setDeleteCentre(c)} className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition-colors"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "sc-approvals" && (
          <div className="space-y-4">
            {registrations.length === 0 ? (
              <div className="bg-card rounded-2xl border border-border shadow-soft p-12 text-center">
                <div className="w-14 h-14 rounded-full bg-primary-light flex items-center justify-center mx-auto mb-4"><Building2 className="w-7 h-7 text-primary" /></div>
                <h2 className="font-display font-bold text-foreground text-lg mb-1">No registrations yet</h2>
                <p className="text-muted-foreground text-sm">New service centre signup requests will appear here.</p>
              </div>
            ) : registrations.map((reg) => (
              <div key={reg.id} className={`bg-card rounded-2xl border border-border shadow-soft p-5 ${reg.status !== "pending" ? "opacity-70" : ""}`}>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-light flex items-center justify-center shrink-0"><Building2 className="w-5 h-5 text-primary" /></div>
                    <div>
                      <h3 className="font-display font-bold text-foreground text-base">{reg.centreName || reg.name}</h3>
                      <p className="text-xs text-muted-foreground">{reg.ownerName} · {reg.email}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full border shrink-0 ${reg.status === "pending" ? "bg-amber-50 border-amber-200 text-amber-600" : reg.status === "approved" ? "bg-emerald-50 border-emerald-200 text-emerald-600" : "bg-red-50 border-red-200 text-red-500"}`}>
                    {reg.status.charAt(0).toUpperCase() + reg.status.slice(1)}
                  </span>
                </div>
                {reg.status === "pending" && (
                  <div className="flex gap-2 pt-3 border-t border-border">
                    <Button size="sm" className="gradient-primary border-0 text-primary-foreground rounded-lg gap-1.5 hover:opacity-90" onClick={async () => { try { await approveRegistration(reg.id); await reloadRegistrations(); await reloadCentres(); } catch (e) { setDataError(apiErrorMessage(e)); } }}>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-lg gap-1.5 border-rose-200 text-rose-500 hover:bg-rose-50" onClick={() => { setRejectRegTarget(reg); setRejectRegReason(""); }}>
                      <Ban className="w-3.5 h-3.5" /> Reject
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />

      {centreModal !== false && <CentreModal centre={centreModal} onSave={saveCentre} onClose={() => setCentreModal(false)} />}
      {deleteCentre && <DeleteModal label={deleteCentre.name} onConfirm={async () => { try { await deleteCentreApi(deleteCentre.id); await reloadCentres(); } catch (e) { setDataError(apiErrorMessage(e)); } setDeleteCentre(null); }} onClose={() => setDeleteCentre(null)} />}
      {deleteUser && <DeleteModal label={deleteUser.name} onConfirm={async () => { try { await deleteUserApi(deleteUser.id); await reloadUsers(); } catch (e) { setDataError(apiErrorMessage(e)); } setDeleteUser(null); }} onClose={() => setDeleteUser(null)} />}
      {rejectRegTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
          <div className="bg-card rounded-2xl shadow-lift border border-border w-full max-w-sm p-6 animate-scale-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-foreground text-lg">Reject Registration</h3>
              <button onClick={() => setRejectRegTarget(null)} className="text-muted-foreground hover:text-foreground text-xl leading-none">✕</button>
            </div>
            <textarea rows={3} value={rejectRegReason} onChange={(e) => setRejectRegReason(e.target.value)} placeholder="e.g. Incomplete information provided..." className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none mb-4" />
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setRejectRegTarget(null)}>Cancel</Button>
              <Button className="flex-1 rounded-xl bg-rose-500 hover:bg-rose-600 border-0 text-white" onClick={async () => { try { await rejectRegistration(rejectRegTarget.id, rejectRegReason || "Registration rejected by admin."); await reloadRegistrations(); } catch (e) { setDataError(apiErrorMessage(e)); } setRejectRegTarget(null); }}>Reject</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
