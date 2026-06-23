import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
const API = "http://localhost:8080"; // set your base URL e.g. "http://localhost:8080"

const CITIES = ["All", "Mumbai", "Delhi", "Bangalore", "Pune"];
const DAYS = ["Thu 19", "Fri 20", "Sat 21", "Sun 22", "Mon 23"];
const PAGE_SIZE = 3;

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [activeDay, setActiveDay] = useState(0);
  const [showMenu, setShowMenu] = useState(false);

  const navigate = useNavigate();
  

 

  const fetchEvents = async () => {
    setLoading(true);
    try {
      let url;
      if (city !== "All") {
        url = `${API}/api/events/city?city=${city.toLowerCase()}`;
        const res = await fetch(url, { credentials: "include" });
        const data = await res.json();
        setEvents(data);
        setTotalPages(1);
      } else {
        url = `${API}/api/events/page?page=${page}&size=${PAGE_SIZE}`;
        const res = await fetch(url, { credentials: "include" });

        
        const data = await res.json();

        console.log("this is the data", data)
        // Spring Page object: data.content, data.totalPages
        if (data.content) {
          setEvents(data.content);
          setTotalPages(data.totalPages);
        } else {
          setEvents(data);
          setTotalPages(1);
        }
      }
    } catch (err) {
      console.error("Failed to fetch events", err);
    } finally {
      setLoading(false);
    }
  };

   useEffect(() => {
    fetchEvents();
  }, [city, page]);

  const handleCityChange = (c) => {
    setCity(c);
    setPage(0);
  };

  function handleNavigation(id){

    navigate("/seats", {state: id})
    
  }

  const handleLogout = async () => {
    await fetch(`${API}/api/logout`, { credentials: "include" });
    navigate("/");
  };

  const filtered = events.filter((e) => {
    const q = search.toLowerCase();
    return (
      !q ||
      e.name?.toLowerCase().includes(q) ||
      e.artist?.toLowerCase().includes(q) ||
      e.venue?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen w-full bg-purple-50 flex items-start justify-center py-6 px-4">
      <div className="w-full max-w-7xl bg-gray-50 rounded-2xl overflow-hidden shadow-sm border border-gray-200">

        {/* Nav */}
        <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100">
          <div className="flex items-center gap-1">
            <span className="text-xl font-semibold text-purple-700">Buzz</span>
            <span className="text-xl font-semibold text-orange-600">Tix</span>
          </div>
          <div onMouseEnter={() => setShowMenu(true)}
  onMouseLeave={() => setShowMenu(false)} className="relative"
>
            <button className="text-gray-400 hover:text-gray-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>
              <button className="w-10 h-10 rounded-full bg-purple-600 text-white text-sm font-medium">
    HI
  </button>

  {showMenu && (
    <div className="absolute right-0 top-full w-52 z-50">
      <div className="mt-2 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden">

        <div className="px-3.5 py-3 border-b border-gray-100">
          <p className="text-sm font-medium text-gray-800">Hi, there 👋</p>
          <p className="text-xs text-gray-400">hi@buzztix.io</p>
        </div>

        <div className="p-1.5">
          <button onClick={()=> navigate("/my-bookings")} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-gray-600 hover:bg-purple-50 transition-colors">
            <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m-6 4h6m-6 4h4M5 5a2 2 0 012-2h10a2 2 0 012 2v14l-4-2-4 2-4-2-4 2V5z" />
            </svg>
            My Bookings
          </button>
          <button onClick={()=> navigate("/my-profile")} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-gray-600 hover:bg-purple-50 transition-colors">
            <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            My Profile
          </button>
        </div>

        <div className="border-t border-gray-100 p-1.5">
          <button onClick={handleLogout}
            
            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-orange-600 hover:bg-orange-50 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>

      </div>
    </div>
  )}
            

          </div>
        </div>

        <div className="p-4 space-y-4">

          {/* Hero */}
          <div className="bg-[#1a1030] rounded-xl p-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-800 opacity-30 rounded-full -translate-y-4 translate-x-4" />
            <div className="absolute bottom-0 right-8 w-14 h-14 bg-purple-500 opacity-20 rounded-full translate-y-4" />
            <div className="relative z-10">
              <p className="text-purple-300 text-xs mb-1">Hi, there! 👋</p>
              <p className="text-white text-lg font-medium leading-snug">
                Discover events<br />near you
              </p>
              <div className="flex items-center gap-1 mt-2">
                <svg className="w-3 h-3 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-purple-400 text-xs">Mumbai, IN</span>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2.5">
            <svg className="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for an artist or venue"
              className="w-full bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none"
            />
          </div>

          {/* City filter */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {CITIES.map((c) => (
              <button
                key={c}
                onClick={() => handleCityChange(c)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  city === c
                    ? "bg-purple-600 text-white border-purple-600"
                    : "bg-white text-gray-500 border-gray-200 hover:border-purple-300"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Date strip */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {DAYS.map((d, i) => {
              const [name, num] = d.split(" ");
              return (
                <button
                  key={i}
                  onClick={() => setActiveDay(i)}
                  className={`shrink-0 flex flex-col items-center px-3 py-1.5 rounded-lg text-xs transition-all ${
                    activeDay === i
                      ? "bg-orange-600 text-white"
                      : "text-gray-500 hover:bg-gray-100"
                  }`}
                >
                  <span className="opacity-75 text-[10px]">{name}</span>
                  <span className="font-medium text-sm">{num}</span>
                </button>
              );
            })}
          </div>

          {/* Section heading */}
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-800">Top events</p>
            <button className="text-xs text-purple-600">See all</button>
          </div>

          {/* Event list */}
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-8">No events found</p>
          ) : (
            <div className="space-y-3">
              {filtered.map((event, idx) => (
                <EventCard key={event.id ?? idx} event={event} handleNavigation={()=> handleNavigation(event.id)}/>
              ))}
            </div>
          )}

          {/* Pagination */}
          {city === "All" && (
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="flex items-center gap-1 px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg text-gray-500 disabled:opacity-40 hover:bg-gray-50"
              >
                ← Prev
              </button>
              <span className="text-xs text-gray-400">
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                className="flex items-center gap-1 px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg text-gray-500 disabled:opacity-40 hover:bg-gray-50"
              >
                Next →
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function EventCard({ event, handleNavigation }) {
  const genreColors = {
    Rock: "#2a1040",
    Electronic: "#0f2a2a",
    Folk: "#1a1a0a",
    Jazz: "#0a1a2a",
    Dance: "#2a0a1a",
    Acoustic: "#1a2a0a",
    Indie: "#2a1a00",
    EDM: "#1a002a",
  };
  const bg = genreColors[event.genre] ?? "#1a1030";

  return (
    <div className="flex bg-white rounded-xl border border-gray-100 overflow-hidden">
      {/* Thumbnail */}
      <div
        className="w-24 shrink-0 flex flex-col items-center justify-center relative"
        style={{ background: bg, minHeight: "90px" }}
      >
        <svg className="w-6 h-6 text-white opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
        </svg>
        {event.genre && (
          <span className="text-[9px] text-white opacity-40 mt-1 text-center px-1">{event.genre}</span>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 min-w-0 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-800 truncate">{event.name}</p>
            {event.artist && (
              <p className="text-xs text-gray-400 mt-0.5 truncate">{event.artist}</p>
            )}
          </div>
          <button onClick={handleNavigation} className="shrink-0 bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium px-3 py-1 rounded-full transition-colors">
            Tickets
          </button>
        </div>

        <div className="mt-2 space-y-1">
          {event.venue && (
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              <span className="truncate">{event.venue}</span>
            </div>
          )}
          {event.date && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {event.date}
              </div>
              {event.genre && (
                <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                  {event.genre}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}