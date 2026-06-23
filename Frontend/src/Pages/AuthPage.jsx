import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../utils/AuthContext";

const API = "http://localhost:8080"; // set your base URL

export default function AuthPage() {
  const [tab, setTab] = useState("login");
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm]   = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [showPw, setShowPw] = useState(false);
  const navigate = useNavigate();

  const {user, setUser } = useAuth();

  useEffect(()=>{
    console.log("this is the user", user)

  },[user])

  const handleLogin = async () => {
    setErr(""); setMsg("");
    const res = await fetch(`${API}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // sends session cookie
      body: JSON.stringify(loginForm),
    });

    const data = await res.text();

    console.log(data)

    
    if (res.ok) {
      setMsg("Login successful!") ;

      setUser(data);

      

      console.log("this is the data",data);

      setTimeout(() => {
        navigate("/events")
        
      }, 1000);


    }
    else {
      setErr("Invalid email or password.");
    }
  };

  const handleRegister = async () => {
    setErr(""); setMsg("");
    if (regForm.password.length < 8) { setErr("Password too short."); return; }
    const res = await fetch(`${API}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(regForm),
    });
    if (res.ok) setMsg("Account created! Please sign in.");
    else setErr("Registration failed. Email may already be taken.");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* Tab switcher */}
        <div className="flex bg-gray-100 rounded-lg p-1 mb-6">
          {["login", "register"].map(t => (
            <button key={t} onClick={() => { setTab(t); setErr(""); setMsg(""); }}
              className={`flex-1 py-2 text-sm rounded-md transition-all
                ${tab === t ? "bg-white shadow-sm text-gray-900 font-medium"
                            : "text-gray-500 hover:text-gray-700"}`}>
              {t === "login" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          {msg && <p className="text-green-600 text-sm mb-4">{msg}</p>}
          {err && <p className="text-red-500 text-sm mb-4">{err}</p>}

          {tab === "login" ? (
            <div className="space-y-4">
              <input type="email" placeholder="Email"
                className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={loginForm.email} onChange={e => setLoginForm({...loginForm, email: e.target.value})} />
              <input type={showPw ? "text" : "password"} placeholder="Password"
                className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={loginForm.password} onChange={e => setLoginForm({...loginForm, password: e.target.value})} />
              <button onClick={handleLogin}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium">
                Sign in
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <input type="text" placeholder="Full name"
                className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={regForm.name} onChange={e => setRegForm({...regForm, name: e.target.value})} />
              <input type="email" placeholder="Email"
                className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={regForm.email} onChange={e => setRegForm({...regForm, email: e.target.value})} />
              <input type="password" placeholder="Password (min. 8 chars)"
                className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={regForm.password} onChange={e => setRegForm({...regForm, password: e.target.value})} />
              <button onClick={handleRegister}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium">
                Create account
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}