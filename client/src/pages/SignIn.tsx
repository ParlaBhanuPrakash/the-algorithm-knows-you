import { FormEvent, useEffect, useRef, useState } from "react";
import { Brain, Eye, EyeOff, Lock, UserRound, UserPlus, KeyRound } from "lucide-react";
import { useNavigate } from "react-router-dom";

const DEMO_USERNAME = "student";
const DEMO_PASSWORD = "Algo@123";
const USERS_KEY = "algo_frontend_users";
function readUsers(): Record<string, any> { try { return JSON.parse(localStorage.getItem(USERS_KEY) || "{}"); } catch { return {}; } }
function writeUsers(users: Record<string, any>) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
async function hashPassword(value: string) { const data=new TextEncoder().encode(value); const digest=await crypto.subtle.digest("SHA-256",data); return Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,"0")).join(""); }

export default function SignIn() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [cardVisible, setCardVisible] = useState(false);
  const [mode, setMode] = useState<"login"|"register"|"forgot">("login");
  const [email, setEmail] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Chroma-key intro video: plays first, then reveals the sign-in card.
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const WORK_W = 1280;
    const WORK_H = 720;
    const KEY_R = 120;
    const KEY_G = 254;
    const KEY_B = 155;
    const THRESHOLD = 45;
    const SOFTNESS = 35;

    let last = 0;
    let rafId = 0;
    let shown = false;

    const off = document.createElement("canvas");
    off.width = WORK_W;
    off.height = WORK_H;
    const octx = off.getContext("2d", { willReadFrequently: true });

    canvas.width = WORK_W;
    canvas.height = WORK_H;

    const process = (now: number) => {
      rafId = requestAnimationFrame(process);
      if (now - last < 40) return;
      last = now;
      if (video.readyState < 2 || !octx || !ctx) return;

      try {
        octx.drawImage(video, 0, 0, WORK_W, WORK_H);
        const data = octx.getImageData(0, 0, WORK_W, WORK_H);
        const d = data.data;

        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];

          const dr = r - KEY_R;
          const dg = g - KEY_G;
          const db = b - KEY_B;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);

          let alpha = (dist - THRESHOLD) / SOFTNESS;
          alpha = alpha < 0 ? 0 : alpha > 1 ? 1 : alpha;

          if (alpha === 0) {
            d[i + 3] = 0;
          } else {
            if (alpha < 1) {
              d[i + 3] = (alpha * 255) | 0;
              if (g > r && g > b) d[i + 1] = r > b ? r : b;
            } else if (g > r && g > b) {
              d[i + 1] = r > b ? r : b;
            }
          }
        }

        octx.putImageData(data, 0, 0);
        ctx.clearRect(0, 0, WORK_W, WORK_H);
        ctx.drawImage(off, 0, 0);
      } catch {
        // ignore transient draw errors while the video is buffering
      }
    };

    const onLoadedData = () => {
      rafId = requestAnimationFrame(process);
    };
    const onTimeUpdate = () => {
      if (!shown && video.currentTime >= 2) {
        shown = true;
        setCardVisible(true);
      }
    };
    const onEnded = () => {
      canvas.style.opacity = "0";
      if (!shown) {
        shown = true;
        setCardVisible(true);
      }
    };

    video.addEventListener("loadeddata", onLoadedData);
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("ended", onEnded);

    return () => {
      cancelAnimationFrame(rafId);
      video.removeEventListener("loadeddata", onLoadedData);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("ended", onEnded);
    };
  }, []);

  const fillDemo = () => {
    setUsername(DEMO_USERNAME);
    setPassword(DEMO_PASSWORD);
    setError("");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault(); setError(""); const key=username.trim().toLowerCase(); const users=readUsers();
    if(mode==="register"){ if(!key||!email.trim()||password.length<6){setError("Enter a username, email and a password with at least 6 characters.");return;} if(users[key]){setError("That username already exists.");return;} const code=Math.random().toString(36).slice(2,8).toUpperCase(); users[key]={id:key,name:username.trim(),email:email.trim(),passwordHash:await hashPassword(password),recoveryCode:code,createdAt:new Date().toISOString(),bio:""}; writeUsers(users); localStorage.setItem("algo_auth","true"); localStorage.setItem("algo_user",username.trim()); localStorage.setItem("algo_auth_user",key); alert(`Account created. Your local recovery code is: ${code}`); navigate("/dashboard",{replace:true}); return; }
    if(mode==="forgot"){const user=users[key]; if(!user||recoveryCode.trim().toUpperCase()!==user.recoveryCode){setError("Username or recovery code is incorrect.");return;} if(password.length<6){setError("Enter a new password with at least 6 characters.");return;} user.passwordHash=await hashPassword(password); writeUsers(users); setMode("login"); setError("Password reset successfully. You can now log in."); return;}
    const user=users[key]; const validDemo=key===DEMO_USERNAME&&password===DEMO_PASSWORD; const passwordHash=await hashPassword(password); if(validDemo&&!user){users[key]={id:key,name:"Demo Student",email:"demo@example.com",passwordHash,recoveryCode:"DEMO01",createdAt:new Date().toISOString(),bio:""};writeUsers(users);} if((user&&user.passwordHash===passwordHash)||validDemo){localStorage.setItem("algo_auth","true");localStorage.setItem("algo_user",user?.name||DEMO_USERNAME);localStorage.setItem("algo_auth_user",key);navigate("/dashboard",{replace:true});return;} setError("Invalid username or password.");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{
        background: "linear-gradient(160deg, #06141B 0%, #11212D 55%, #253745 100%)",
      }}
    >
      {/* Ambient glow accents pulled from the palette */}
      <div
        className="absolute -top-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{ background: "#4A5C6A" }}
      />
      <div
        className="absolute -bottom-40 -left-40 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-20"
        style={{ background: "#9BA8AB" }}
      />

      {/* Chroma-keyed intro video, plays first */}
      <canvas
        ref={canvasRef}
        className="fixed top-1/2 left-1/2 pointer-events-none"
        style={{
          transform: "translate(-50%, -50%)",
          width: "50vw",
          height: "50vh",
          objectFit: "cover",
          zIndex: 2,
          transition: "opacity 0.8s ease",
        }}
      />
      <video
        ref={videoRef}
        src="/v1.mp4"
        muted
        autoPlay
        playsInline
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          opacity: 0,
          pointerEvents: "none",
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        <div
          className="rounded-2xl shadow-2xl p-8 sm:p-10 border transition-opacity duration-700"
          style={{
            background: "rgba(37, 55, 69, 0.55)",
            borderColor: "rgba(155, 168, 171, 0.25)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            opacity: cardVisible ? 1 : 0,
            pointerEvents: cardVisible ? "auto" : "none",
          }}
        >
          <div className="flex justify-center mb-5">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ background: "#06141B" }}
            >
              <Brain className="w-7 h-7" style={{ color: "#CCD0CF" }} />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-center" style={{ color: "#CCD0CF" }}>
            {mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : "Reset your password"}
          </h1>
          <p className="text-sm text-center mt-1 mb-7" style={{ color: "#9BA8AB" }}>
            {mode === "login" ? "Sign in to continue to The Algorithm Knows You" : mode === "register" ? "Create a separate local profile for your learning data" : "Use your local recovery code to reset your password"}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-semibold mb-1.5" style={{ color: "#CCD0CF" }}>
                Username
              </label>
              <div className="relative">
                <UserRound
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "#9BA8AB" }}
                />
                <input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  autoComplete="username"
                  className="w-full rounded-xl py-3 pl-10 pr-3 text-sm outline-none border transition-shadow"
                  style={{
                    background: "rgba(17, 33, 45, 0.6)",
                    borderColor: "rgba(74, 92, 106, 0.6)",
                    color: "#CCD0CF",
                  }}
                  required
                />
              </div>
            </div>

            {mode === "register" && <div><label htmlFor="email" className="block text-sm font-semibold mb-1.5" style={{color:"#CCD0CF"}}>Email</label><input id="email" value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="you@example.com" className="w-full rounded-xl py-3 px-3 text-sm outline-none border" style={{background:"rgba(17,33,45,.6)",borderColor:"rgba(74,92,106,.6)",color:"#CCD0CF"}} required /></div>}
            {mode === "forgot" && <div><label htmlFor="recovery" className="block text-sm font-semibold mb-1.5" style={{color:"#CCD0CF"}}>Recovery code</label><div className="relative"><KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{color:"#9BA8AB"}}/><input id="recovery" value={recoveryCode} onChange={e=>setRecoveryCode(e.target.value)} placeholder="ABC123" className="w-full rounded-xl py-3 pl-10 pr-3 text-sm outline-none border" style={{background:"rgba(17,33,45,.6)",borderColor:"rgba(74,92,106,.6)",color:"#CCD0CF"}} required /></div></div>}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold mb-1.5" style={{ color: "#CCD0CF" }}>
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: "#9BA8AB" }}
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-xl py-3 pl-10 pr-10 text-sm outline-none border transition-shadow"
                  style={{
                    background: "rgba(17, 33, 45, 0.6)",
                    borderColor: "rgba(74, 92, 106, 0.6)",
                    color: "#CCD0CF",
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: "#9BA8AB" }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="rounded-lg border px-3 py-2 text-xs"
                style={{ background: "rgba(220, 38, 38, 0.1)", borderColor: "rgba(220,38,38,0.3)", color: "#fca5a5" }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl py-3.5 font-bold shadow-sm transition-transform active:translate-y-px"
              style={{ background: "#9BA8AB", color: "#06141B" }}
            >
              Log in
            </button>
          </form>

          {mode === "login" && <div className="mt-5 rounded-xl border p-4" style={{borderColor:"rgba(74,92,106,.5)",background:"rgba(17,33,45,.5)"}}><div className="flex items-center justify-between gap-3 mb-2"><p className="text-xs font-bold uppercase tracking-wide" style={{color:"#CCD0CF"}}>Demo Login</p><button type="button" onClick={fillDemo} className="text-xs font-semibold underline underline-offset-2" style={{color:"#9BA8AB"}}>Use demo credentials</button></div><div className="grid grid-cols-2 gap-2 text-xs"><div className="rounded-lg p-2" style={{background:"rgba(37,55,69,.7)"}}><span className="block" style={{color:"#9BA8AB"}}>Username</span><strong style={{color:"#CCD0CF"}}>student</strong></div><div className="rounded-lg p-2" style={{background:"rgba(37,55,69,.7)"}}><span className="block" style={{color:"#9BA8AB"}}>Password</span><strong style={{color:"#CCD0CF"}}>Algo@123</strong></div></div><p className="text-[11px] mt-2" style={{color:"#9BA8AB"}}>Frontend-only mode stores accounts and learning data in this browser. It is suitable for a prototype, not production authentication.</p></div>}
          <div className="grid grid-cols-3 gap-2 mt-5 text-xs"><button type="button" onClick={()=>{setMode("login");setError("")}} className="rounded-lg py-2 hover:bg-white/5" style={{color:"#9BA8AB"}}><UserRound className="w-3 h-3 inline mr-1"/>Login</button><button type="button" onClick={()=>{setMode("register");setError("")}} className="rounded-lg py-2 hover:bg-white/5" style={{color:"#9BA8AB"}}><UserPlus className="w-3 h-3 inline mr-1"/>Register</button><button type="button" onClick={()=>{setMode("forgot");setError("")}} className="rounded-lg py-2 hover:bg-white/5" style={{color:"#9BA8AB"}}><KeyRound className="w-3 h-3 inline mr-1"/>Forgot</button></div>
          <p className="text-[11px] text-center mt-4" style={{color:"#4A5C6A"}}>No server, database, or external AI key is required for this frontend build.</p>
        </div>
      </div>
    </div>
  );
}
