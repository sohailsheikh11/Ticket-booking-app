import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import SideBar from "../component/SideBar";

const API = "http://localhost:8080"; // set your base URL e.g. "http://localhost:8080"
const PAGE_SIZE = 5;

const STATUS_STYLE = {
  Upcoming: "bg-green-50 text-green-800",
  "Sold out": "bg-orange-50 text-orange-800",
  Draft: "bg-gray-100 text-gray-600",
  Past: "bg-gray-100 text-gray-400",
};

const NAV_ITEMS = [
  { icon: "layout-dashboard", label: "Dashboard", path: "/admin" },
  { icon: "calendar-plus", label: "Add event", path: "/admin/events/new" },
  { icon: "list", label: "All events", path: "/admin/events", active: true },
  { icon: "ticket", label: "Bookings", path: "/admin/bookings" },
  { icon: "users", label: "Users", path: "/admin/users" },
];

export default function AdminAllEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("date-asc");
  const [page, setPage] = useState(0);
  const [toast, setToast] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);



   const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/events/`, { credentials: "include" });
      const data = await res.json();
      setEvents(data.content ?? data ?? []);
    } catch (err) {
      console.error("Failed to fetch events", err);
      showToast("Failed to load events", "error");
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
    fetchEvents();
  }, []);

 

  const cities = useMemo(
    () => [...new Set(events.map((e) => e.city).filter(Boolean))],
    [events]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let list = events.filter((e) => {
      const matchQ =
        !q ||
        e.name?.toLowerCase().includes(q) ||
        e.artist?.toLowerCase().includes(q) ||
        e.venue?.toLowerCase().includes(q);
      const matchCity = !cityFilter || e.city === cityFilter;
      const matchStatus = !statusFilter || e.status === statusFilter;
      return matchQ && matchCity && matchStatus;
    });

    list = [...list].sort((a, b) => {
      if (sortBy === "date-asc") return new Date(a.date) - new Date(b.date);
      if (sortBy === "date-desc") return new Date(b.date) - new Date(a.date);
      if (sortBy === "name-asc") return a.name.localeCompare(b.name);
      if (sortBy === "bookings-desc") return (b.bookings ?? 0) - (a.bookings ?? 0);
      return 0;
    });

    return list;
  }, [events, search, cityFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const metrics = {
    total: events.length,
    upcoming: events.filter((e) => e.status === "Upcoming").length,
    soldOut: events.filter((e) => e.status === "Sold out").length,
    draft: events.filter((e) => e.status === "Draft").length,
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`${API}/api/events/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id));
        showToast("Event deleted", "error");
      } else {
        showToast("Failed to delete event", "error");
      }
    } catch {
      showToast("Network error", "error");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">

      <SideBar NAV_ITEMS={NAV_ITEMS} navigate={navigate}/>

      {/* Main */}
      <main className="flex-1 min-w-0 p-5 overflow-x-auto">

        {toast && (
          <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-lg text-sm font-medium text-white shadow ${
            toast.type === "error" ? "bg-red-500" : "bg-emerald-600"
          }`}>
            {toast.msg}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <h1 className="text-base font-medium text-gray-800">All events</h1>
            <p className="text-xs text-gray-400 mt-0.5">{events.length} events total</p>
          </div>
          <button
            onClick={() => navigate("/admin/events/new")}
            className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors"
          >
            + Add event
          </button>
        </div>

        {/* Metrics */}
        <div className="flex gap-3 mb-4 flex-wrap">
          {[
            ["Total events", metrics.total],
            ["Upcoming", metrics.upcoming],
            ["Sold out", metrics.soldOut],
            ["Draft", metrics.draft],
          ].map(([label, value]) => (
            <div key={label} className="bg-gray-100 rounded-lg px-4 py-3 flex-1 min-w-[120px]">
              <p className="text-xs text-gray-400 mb-1">{label}</p>
              <p className="text-xl font-medium text-gray-800">{value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-3 flex-wrap">
          <div className="relative flex-1 min-w-[180px]">
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              placeholder="Search events, artists, venues..."
              className="w-full pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 bg-white"
            />
          </div>
          <select value={cityFilter} onChange={(e) => { setCityFilter(e.target.value); setPage(0); }} className="px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white text-gray-600">
            <option value="">All cities</option>
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }} className="px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white text-gray-600">
            <option value="">All statuses</option>
            <option>Upcoming</option>
            <option>Sold out</option>
            <option>Draft</option>
            <option>Past</option>
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-3 py-2 text-xs border border-gray-200 rounded-lg bg-white text-gray-600">
            <option value="date-asc">Date ↑</option>
            <option value="date-desc">Date ↓</option>
            <option value="name-asc">Name A-Z</option>
            <option value="bookings-desc">Most booked</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  {["Event", "City", "Date", "Price", "Bookings", "Status", ""].map((h) => (
                    <th key={h} className="text-left px-3 py-2 text-[11px] font-medium text-gray-400 uppercase tracking-wide border-b border-gray-100 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-10 text-sm text-gray-400">Loading events...</td></tr>
                ) : pageItems.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-sm text-gray-400">No events match your filters</td></tr>
                ) : (
                  pageItems.map((e) => {
                    const pct = e.capacity ? Math.round(((e.bookings ?? 0) / e.capacity) * 100) : 0;
                    return (
                      <tr key={e.id} className="hover:bg-gray-50 border-b border-gray-50">
                        <td className="px-3 py-2.5">
                          <p className="font-medium text-gray-800">{e.name}</p>
                          <p className="text-[11px] text-gray-400">{e.artist}</p>
                        </td>
                        <td className="px-3 py-2.5 text-gray-600">{e.city}</td>
                        <td className="px-3 py-2.5 text-gray-600 whitespace-nowrap">
                          {e.date ? new Date(e.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-"}
                        </td>
                        <td className="px-3 py-2.5 text-gray-600">₹{e.regularPrice?.toLocaleString("en-IN") ?? e.price?.toLocaleString("en-IN") ?? "-"}</td>
                        <td className="px-3 py-2.5 text-gray-600">
                          {e.bookings ?? 0}/{e.capacity ?? "-"}
                          {e.capacity ? <span className="text-[11px] text-gray-400"> ({pct}%)</span> : null}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${STATUS_STYLE[e.status] ?? "bg-gray-100 text-gray-500"}`}>
                            {e.status ?? "Upcoming"}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right whitespace-nowrap">
                          <button onClick={() => navigate(`/admin/events/${e.id}/edit`)} className="text-gray-400 hover:text-gray-700 p-1" title="Edit">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828z" /></svg>
                          </button>
                          <button onClick={() => navigate(`/events/${e.id}`)} className="text-gray-400 hover:text-gray-700 p-1" title="View">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                          </button>
                          <button onClick={() => setDeleteTarget(e)} className="text-gray-400 hover:text-red-500 p-1" title="Delete">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-gray-400">
            {filtered.length === 0
              ? "No results"
              : `Showing ${page * PAGE_SIZE + 1}-${Math.min((page + 1) * PAGE_SIZE, filtered.length)} of ${filtered.length}`}
          </span>
          <div className="flex gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-md text-gray-500 disabled:opacity-40"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className={`px-3 py-1.5 text-xs rounded-md border ${
                  i === page ? "bg-purple-600 text-white border-purple-600" : "bg-white text-gray-500 border-gray-200"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-md text-gray-500 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>

      </main>

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/45 flex items-center justify-center z-50" onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-xl p-5 max-w-xs w-[90%]" onClick={(e) => e.stopPropagation()}>
            <p className="text-sm font-medium text-gray-800 mb-1.5">Delete this event?</p>
            <p className="text-xs text-gray-500 mb-4">"{deleteTarget.name}" will be permanently removed.</p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setDeleteTarget(null)} className="px-3.5 py-1.5 text-xs border border-gray-200 rounded-lg text-gray-600">
                Cancel
              </button>
              <button onClick={handleDelete} className="px-3.5 py-1.5 text-xs bg-red-500 hover:bg-red-600 text-white rounded-lg">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}