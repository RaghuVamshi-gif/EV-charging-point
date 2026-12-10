import { useState, useEffect, useRef } from "react";
import {
  Zap, ArrowRight, ArrowLeft, Eye, EyeOff, Car, ChevronRight,
  CreditCard, MapPin, SlidersHorizontal, Star, Navigation2,
  Clock, Battery, Wifi, CheckCircle, Receipt, X, Check,
  ChevronDown, Search, Filter, Bolt, Phone, Mail, Lock,
  User, Plus, Minus, AlertCircle, Home, RotateCcw,
} from "lucide-react";

type Screen =
  | "splash"
  | "signup"
  | "add-vehicle"
  | "add-payment"
  | "find-charger"
  | "filter-chargers"
  | "charger-details"
  | "navigate"
  | "start-charging"
  | "monitor-charging"
  | "stop-charging"
  | "pay"
  | "receipt"
  | "done";

const SCREEN_ORDER: Screen[] = [
  "splash","signup","add-vehicle","add-payment","find-charger",
  "filter-chargers","charger-details","navigate","start-charging",
  "monitor-charging","stop-charging","pay","receipt","done",
];

function StatusBar() {
  return (
    <div className="flex items-center justify-between px-5 pt-3 pb-1 flex-shrink-0" style={{ height: 36 }}>
      <span style={{ fontSize: 12, fontWeight: 600, color: "#EDF1FF", fontFamily: "'Chakra Petch', sans-serif" }}>9:41</span>
      <div className="flex items-center gap-1.5">
        <Wifi size={11} color="#EDF1FF" />
        <Battery size={13} color="#EDF1FF" />
      </div>
    </div>
  );
}

function BackButton({ onBack }: { onBack: () => void }) {
  return (
    <button
      onClick={onBack}
      className="rounded-xl flex items-center justify-center"
      style={{ width: 36, height: 36, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
    >
      <ArrowLeft size={16} color="#EDF1FF" />
    </button>
  );
}

function PrimaryBtn({ label, onClick, disabled, icon }: { label: string; onClick: () => void; disabled?: boolean; icon?: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-2xl flex items-center justify-center gap-2 transition-opacity"
      style={{
        height: 54,
        background: disabled ? "rgba(0,224,154,0.2)" : "#00E09A",
        color: disabled ? "rgba(2,15,8,0.5)" : "#020F08",
        fontWeight: 700,
        fontSize: 15,
        fontFamily: "'Rubik', sans-serif",
        border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {icon}
      {label}
    </button>
  );
}

function Input({
  label, placeholder, type = "text", icon, value, onChange, right,
}: {
  label?: string; placeholder: string; type?: string; icon?: React.ReactNode;
  value?: string; onChange?: (v: string) => void; right?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <span style={{ fontSize: 12, fontWeight: 500, color: "#A8B4D4", fontFamily: "'Rubik', sans-serif" }}>{label}</span>}
      <div className="relative flex items-center">
        {icon && <div className="absolute left-4" style={{ color: "#6A7899" }}>{icon}</div>}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="w-full rounded-2xl outline-none"
          style={{
            height: 52,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            color: "#EDF1FF",
            fontSize: 14,
            fontFamily: "'Rubik', sans-serif",
            paddingLeft: icon ? 44 : 18,
            paddingRight: right ? 44 : 18,
          }}
        />
        {right && <div className="absolute right-4">{right}</div>}
      </div>
    </div>
  );
}

// ──────────────── SCREENS ────────────────

function SplashScreen({ next }: { next: () => void }) {
  useEffect(() => { const t = setTimeout(next, 2200); return () => clearTimeout(t); }, []);
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-6 px-8">
      <div
        className="rounded-3xl flex items-center justify-center"
        style={{ width: 88, height: 88, background: "linear-gradient(135deg, #00E09A, #2B65FF)", boxShadow: "0 0 48px rgba(0,224,154,0.45)" }}
      >
        <Zap size={44} color="#020F08" fill="#020F08" />
      </div>
      <div className="text-center">
        <div style={{ fontFamily: "'Chakra Petch', sans-serif", fontWeight: 700, fontSize: 32, color: "#EDF1FF", letterSpacing: "-0.01em" }}>
          VOLTLINE
        </div>
        <div style={{ fontSize: 13, color: "#6A7899", marginTop: 6, fontFamily: "'Rubik', sans-serif" }}>Charge smarter. Go farther.</div>
      </div>
      <div className="flex gap-1.5 mt-4">
        {[0,1,2].map((i) => (
          <div key={i} className="rounded-full" style={{ width: i === 0 ? 20 : 6, height: 6, background: i === 0 ? "#00E09A" : "rgba(255,255,255,0.15)" }} />
        ))}
      </div>
    </div>
  );
}

function SignUpScreen({ next }: { next: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [tab, setTab] = useState<"signup" | "login">("signup");
  return (
    <div className="flex-1 flex flex-col px-6 gap-5 overflow-y-auto pb-6" style={{ scrollbarWidth: "none" }}>
      <div>
        <div style={{ fontFamily: "'Chakra Petch', sans-serif", fontWeight: 700, fontSize: 24, color: "#EDF1FF" }}>
          {tab === "signup" ? "Create account" : "Welcome back"}
        </div>
        <div style={{ fontSize: 13, color: "#6A7899", marginTop: 4, fontFamily: "'Rubik', sans-serif" }}>
          {tab === "signup" ? "Join Voltline to start charging" : "Sign in to your account"}
        </div>
      </div>
      <div className="flex rounded-2xl p-1" style={{ background: "rgba(255,255,255,0.05)" }}>
        {(["signup","login"] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className="flex-1 rounded-xl py-2.5 transition-all"
            style={{ background: tab === t ? "#00E09A" : "transparent", color: tab === t ? "#020F08" : "#6A7899", fontWeight: 600, fontSize: 13, fontFamily: "'Rubik', sans-serif", border: "none", cursor: "pointer" }}>
            {t === "signup" ? "Sign Up" : "Log In"}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {tab === "signup" && (
          <Input label="Full Name" placeholder="Aisha Kumar" icon={<User size={16} />} value={name} onChange={setName} />
        )}
        <Input label="Email Address" placeholder="aisha@email.com" type="email" icon={<Mail size={16} />} value={email} onChange={setEmail} />
        <Input
          label="Password" placeholder="••••••••" type={showPass ? "text" : "password"}
          icon={<Lock size={16} />} value={pass} onChange={setPass}
          right={
            <button onClick={() => setShowPass(!showPass)} style={{ background: "none", border: "none", cursor: "pointer", color: "#6A7899" }}>
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />
      </div>
      {tab === "signup" && (
        <div className="flex items-start gap-2">
          <div className="rounded flex items-center justify-center mt-0.5 flex-shrink-0" style={{ width: 18, height: 18, background: "rgba(0,224,154,0.15)", border: "1px solid rgba(0,224,154,0.3)" }}>
            <Check size={11} color="#00E09A" />
          </div>
          <span style={{ fontSize: 12, color: "#6A7899", fontFamily: "'Rubik', sans-serif", lineHeight: 1.5 }}>
            I agree to the <span style={{ color: "#00E09A" }}>Terms of Service</span> and <span style={{ color: "#00E09A" }}>Privacy Policy</span>
          </span>
        </div>
      )}
      <div className="mt-auto">
        <PrimaryBtn label={tab === "signup" ? "Create Account" : "Sign In"} onClick={next} />
        <div className="text-center mt-4">
          <span style={{ fontSize: 12, color: "#6A7899", fontFamily: "'Rubik', sans-serif" }}>Or continue with </span>
          <button onClick={next} style={{ fontSize: 12, color: "#00E09A", fontWeight: 600, background: "none", border: "none", cursor: "pointer", fontFamily: "'Rubik', sans-serif" }}>Google</button>
        </div>
      </div>
    </div>
  );
}

function AddVehicleScreen({ next, back }: { next: () => void; back: () => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const VEHICLES = [
    { id: "model3", brand: "Tesla", model: "Model 3 Long Range", range: "576 km", plug: "CCS + CHAdeMO", icon: "🚗" },
    { id: "ioniq6", brand: "Hyundai", model: "IONIQ 6 AWD", range: "614 km", plug: "CCS", icon: "🚙" },
    { id: "etron", brand: "Audi", model: "e-tron GT", range: "488 km", plug: "CCS", icon: "🏎️" },
    { id: "leaf", brand: "Nissan", model: "Leaf Plus", range: "364 km", plug: "CHAdeMO", icon: "🚗" },
  ];
  return (
    <div className="flex-1 flex flex-col px-6 gap-5 overflow-y-auto pb-6" style={{ scrollbarWidth: "none" }}>
      <div className="flex items-center gap-3">
        <BackButton onBack={back} />
        <div>
          <div style={{ fontFamily: "'Chakra Petch', sans-serif", fontWeight: 700, fontSize: 22, color: "#EDF1FF" }}>Add Your Vehicle</div>
          <div style={{ fontSize: 12, color: "#6A7899", fontFamily: "'Rubik', sans-serif" }}>Select to auto-configure charging settings</div>
        </div>
      </div>
      <div className="relative">
        <Search size={15} color="#6A7899" className="absolute left-4 top-1/2 -translate-y-1/2" />
        <input placeholder="Search make or model…" className="w-full rounded-2xl outline-none"
          style={{ height: 46, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#EDF1FF", fontSize: 13, fontFamily: "'Rubik', sans-serif", paddingLeft: 42 }} />
      </div>
      <div className="flex flex-col gap-3">
        {VEHICLES.map((v) => (
          <button key={v.id} onClick={() => setSelected(v.id)}
            className="rounded-2xl p-4 flex items-center gap-4 transition-all text-left"
            style={{ background: selected === v.id ? "rgba(0,224,154,0.07)" : "rgba(255,255,255,0.03)", border: `1.5px solid ${selected === v.id ? "rgba(0,224,154,0.35)" : "rgba(255,255,255,0.07)"}`, cursor: "pointer" }}>
            <div className="text-3xl">{v.icon}</div>
            <div className="flex-1">
              <div style={{ fontSize: 13, fontWeight: 600, color: "#EDF1FF", fontFamily: "'Rubik', sans-serif" }}>{v.brand} {v.model}</div>
              <div style={{ fontSize: 11, color: "#6A7899", marginTop: 2, fontFamily: "'JetBrains Mono', monospace" }}>{v.range} · {v.plug}</div>
            </div>
            <div className="rounded-full flex items-center justify-center" style={{ width: 22, height: 22, background: selected === v.id ? "#00E09A" : "rgba(255,255,255,0.07)", border: `2px solid ${selected === v.id ? "#00E09A" : "rgba(255,255,255,0.15)"}` }}>
              {selected === v.id && <Check size={12} color="#020F08" />}
            </div>
          </button>
        ))}
      </div>
      <div className="mt-auto">
        <PrimaryBtn label="Continue" onClick={next} disabled={!selected} />
        <button onClick={next} style={{ width: "100%", marginTop: 12, background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#6A7899", fontFamily: "'Rubik', sans-serif" }}>
          Skip for now
        </button>
      </div>
    </div>
  );
}

function AddPaymentScreen({ next, back }: { next: () => void; back: () => void }) {
  const [cardNum, setCardNum] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [name, setName] = useState("");
  const formatCard = (v: string) => v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  const formatExp = (v: string) => { const d = v.replace(/\D/g,"").slice(0,4); return d.length >= 3 ? d.slice(0,2)+"/"+d.slice(2) : d; };
  return (
    <div className="flex-1 flex flex-col px-6 gap-5 overflow-y-auto pb-6" style={{ scrollbarWidth: "none" }}>
      <div className="flex items-center gap-3">
        <BackButton onBack={back} />
        <div>
          <div style={{ fontFamily: "'Chakra Petch', sans-serif", fontWeight: 700, fontSize: 22, color: "#EDF1FF" }}>Add Payment</div>
          <div style={{ fontSize: 12, color: "#6A7899", fontFamily: "'Rubik', sans-serif" }}>Securely saved for one-tap charging</div>
        </div>
      </div>
      {/* Card preview */}
      <div className="rounded-3xl p-5 relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0E2040 0%, #0A1428 60%, #0D1E38 100%)", border: "1px solid rgba(43,101,255,0.25)", minHeight: 160 }}>
        <div className="absolute -right-8 -top-8 rounded-full opacity-10" style={{ width: 120, height: 120, background: "#2B65FF" }} />
        <div className="absolute -right-4 bottom-0 rounded-full opacity-5" style={{ width: 80, height: 80, background: "#00E09A" }} />
        <div className="flex justify-between items-start mb-8">
          <div className="rounded flex items-center justify-center" style={{ width: 30, height: 22, background: "linear-gradient(135deg,#00E09A,#2B65FF)" }}>
            <Zap size={14} color="#020F08" fill="#020F08" />
          </div>
          <span style={{ fontFamily: "'Chakra Petch', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.5)", letterSpacing: "0.1em" }}>VOLTLINE PAY</span>
        </div>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 16, color: "#EDF1FF", letterSpacing: "0.1em", marginBottom: 12 }}>
          {cardNum || "•••• •••• •••• ••••"}
        </div>
        <div className="flex justify-between items-end">
          <div>
            <div style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Card Holder</div>
            <div style={{ fontSize: 13, color: "#EDF1FF", fontFamily: "'Rubik', sans-serif", fontWeight: 500 }}>{name || "Full Name"}</div>
          </div>
          <div>
            <div style={{ fontSize: 9, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Expires</div>
            <div style={{ fontSize: 13, color: "#EDF1FF", fontFamily: "'JetBrains Mono', monospace" }}>{expiry || "MM/YY"}</div>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Input label="Card Number" placeholder="1234 5678 9012 3456" icon={<CreditCard size={15} />}
          value={cardNum} onChange={(v) => setCardNum(formatCard(v))} />
        <Input label="Cardholder Name" placeholder="Aisha Kumar" icon={<User size={15} />} value={name} onChange={setName} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Expiry" placeholder="MM/YY" value={expiry} onChange={(v) => setExpiry(formatExp(v))} />
          <Input label="CVV" placeholder="•••" type="password" value={cvv} onChange={(v) => setCvv(v.slice(0,4))} />
        </div>
      </div>
      <div className="flex items-center gap-2 rounded-2xl px-4 py-3" style={{ background: "rgba(0,224,154,0.05)", border: "1px solid rgba(0,224,154,0.12)" }}>
        <Shield size={14} color="#00E09A" />
        <span style={{ fontSize: 12, color: "#6A7899", fontFamily: "'Rubik', sans-serif" }}>256-bit encryption · PCI DSS compliant</span>
      </div>
      <div className="mt-auto">
        <PrimaryBtn label="Save & Continue" onClick={next} icon={<Lock size={15} />} />
        <div className="flex items-center justify-center gap-4 mt-4">
          {["Apple Pay","Google Pay","PayPal"].map((m) => (
            <button key={m} onClick={next} style={{ fontSize: 11, color: "#6A7899", background: "none", border: "none", cursor: "pointer", fontFamily: "'Rubik', sans-serif" }}>{m}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Shield({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  );
}

function FindChargerScreen({ next, back, onFilter }: { next: () => void; back: () => void; onFilter: () => void }) {
  const STATIONS = [
    { name: "Voltline Hub — Marina Bay", dist: "0.4 km", available: 6, total: 8, speed: "150 kW DC", rating: 4.9, price: "$0.35/kWh" },
    { name: "GreenCharge Plaza", dist: "1.1 km", available: 2, total: 4, speed: "50 kW AC", rating: 4.5, price: "$0.28/kWh" },
    { name: "Voltline Express — Orchard", dist: "2.3 km", available: 10, total: 12, speed: "350 kW DC", rating: 4.8, price: "$0.42/kWh" },
    { name: "EcoPoint Charging", dist: "3.0 km", available: 0, total: 6, speed: "22 kW AC", rating: 4.2, price: "$0.22/kWh" },
  ];
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Mini map */}
      <div className="relative flex-shrink-0" style={{ height: 220, background: "#0D1424" }}>
        <svg className="absolute inset-0 w-full h-full opacity-25" viewBox="0 0 320 220">
          <defs>
            <pattern id="g2" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(100,140,220,0.3)" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="320" height="220" fill="url(#g2)" />
          <path d="M 0 120 Q 100 100 200 130 Q 280 150 320 110" fill="none" stroke="rgba(43,101,255,0.3)" strokeWidth="2" />
          <path d="M 80 0 L 95 220" stroke="rgba(100,140,255,0.2)" strokeWidth="1.5" strokeDasharray="4 4" />
          <path d="M 0 160 L 320 145" stroke="rgba(100,140,255,0.15)" strokeWidth="1.5" strokeDasharray="3 5" />
        </svg>
        {[{ x:70,y:80,avail:true,fast:true },{ x:155,y:110,avail:true,fast:false },{ x:240,y:65,avail:false,fast:true },{ x:110,y:165,avail:true,fast:true }].map((p,i)=>(
          <div key={i} className="absolute flex flex-col items-center" style={{ left:p.x-14, top:p.y-28 }}>
            <div className="rounded-xl flex items-center justify-center" style={{ width:28,height:28, background: p.avail?(p.fast?"#00E09A":"#2B65FF"):"rgba(255,255,255,0.15)", boxShadow: p.avail?`0 0 14px ${p.fast?"rgba(0,224,154,0.5)":"rgba(43,101,255,0.5)"}`:"none" }}>
              <Zap size={13} color={p.avail?"#020F08":"rgba(255,255,255,0.4)"} fill={p.avail?"#020F08":"none"} />
            </div>
            <div className="w-1.5 h-2 rounded-b" style={{ background: p.avail?(p.fast?"#00E09A":"#2B65FF"):"rgba(255,255,255,0.15)" }} />
          </div>
        ))}
        <div className="absolute flex flex-col items-center" style={{ left:153,top:112 }}>
          <div className="rounded-full border-2 border-white flex items-center justify-center" style={{ width:16,height:16,background:"#2B65FF" }}>
            <div className="rounded-full" style={{ width:6,height:6,background:"white" }} />
          </div>
        </div>
        <div className="absolute top-3 left-3 right-3 flex gap-2">
          <div className="flex-1 rounded-xl flex items-center gap-2 px-3" style={{ background:"rgba(14,18,33,0.9)",height:38,backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.08)" }}>
            <Search size={13} color="#6A7899" />
            <span style={{ fontSize:12,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>Search charging stations…</span>
          </div>
          <button onClick={onFilter} className="rounded-xl flex items-center justify-center" style={{ width:38,height:38,background:"rgba(14,18,33,0.9)",border:"1px solid rgba(0,224,154,0.3)",cursor:"pointer" }}>
            <SlidersHorizontal size={14} color="#00E09A" />
          </button>
        </div>
      </div>
      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3" style={{ scrollbarWidth:"none" }}>
        <div className="flex items-center justify-between mb-1">
          <span style={{ fontSize:12,fontWeight:600,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>Nearby Stations</span>
          <span style={{ fontSize:11,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>4 found</span>
        </div>
        {STATIONS.map((s,i) => (
          <button key={i} onClick={next} className="rounded-2xl p-4 text-left w-full transition-all"
            style={{ background:"#0E1221",border:`1px solid ${s.available===0?"rgba(255,255,255,0.05)":"rgba(255,255,255,0.07)"}`,cursor:"pointer",opacity:s.available===0?0.6:1 }}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div style={{ fontSize:13,fontWeight:600,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>{s.name}</div>
                <div style={{ fontSize:11,color:"#6A7899",marginTop:2,fontFamily:"'JetBrains Mono',monospace" }}>{s.dist} · {s.speed}</div>
              </div>
              <div className="flex items-center gap-1">
                <Star size={11} color="#FFB84C" fill="#FFB84C" />
                <span style={{ fontSize:11,color:"#A8B4D4",fontFamily:"'Rubik',sans-serif" }}>{s.rating}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="rounded-full w-2 h-2" style={{ background: s.available>0?"#00E09A":"#FF4560", boxShadow: s.available>0?"0 0 6px rgba(0,224,154,0.6)":"none" }} />
                <span style={{ fontSize:11,color:s.available>0?"#00E09A":"#FF4560",fontFamily:"'Rubik',sans-serif",fontWeight:500 }}>
                  {s.available>0?`${s.available}/${s.total} available`:"All occupied"}
                </span>
              </div>
              <span style={{ fontSize:12,fontFamily:"'JetBrains Mono',monospace",color:"#A8B4D4" }}>{s.price}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function FilterChargersScreen({ next, back }: { next: () => void; back: () => void }) {
  const [speed, setSpeed] = useState<string[]>(["DC Fast"]);
  const [maxDist, setMaxDist] = useState(5);
  const [minAvail, setMinAvail] = useState(true);
  const [connectors, setConnectors] = useState<string[]>(["CCS"]);
  const SPEEDS = ["DC Fast","AC Level 2","AC Level 1"];
  const CONN = ["CCS","CHAdeMO","Type 2","Tesla"];
  const toggle = (arr: string[], setArr: (v:string[])=>void, val:string) =>
    setArr(arr.includes(val) ? arr.filter(x=>x!==val) : [...arr,val]);
  return (
    <div className="flex-1 flex flex-col px-6 gap-5 overflow-y-auto pb-6" style={{ scrollbarWidth:"none" }}>
      <div className="flex items-center gap-3">
        <BackButton onBack={back} />
        <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:22,color:"#EDF1FF" }}>Filter Chargers</div>
      </div>
      <div className="flex flex-col gap-5">
        <div>
          <div style={{ fontSize:12,fontWeight:600,color:"#A8B4D4",marginBottom:10,fontFamily:"'Rubik',sans-serif" }}>Charging Speed</div>
          <div className="flex flex-col gap-2">
            {SPEEDS.map((s) => (
              <button key={s} onClick={() => toggle(speed,setSpeed,s)} className="flex items-center justify-between rounded-xl px-4 py-3"
                style={{ background:speed.includes(s)?"rgba(0,224,154,0.07)":"rgba(255,255,255,0.03)",border:`1px solid ${speed.includes(s)?"rgba(0,224,154,0.3)":"rgba(255,255,255,0.07)"}`,cursor:"pointer" }}>
                <span style={{ fontSize:13,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>{s}</span>
                <div className="rounded-full flex items-center justify-center" style={{ width:20,height:20,background:speed.includes(s)?"#00E09A":"transparent",border:`2px solid ${speed.includes(s)?"#00E09A":"rgba(255,255,255,0.2)"}` }}>
                  {speed.includes(s)&&<Check size={11} color="#020F08" />}
                </div>
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="flex justify-between items-center mb-3">
            <span style={{ fontSize:12,fontWeight:600,color:"#A8B4D4",fontFamily:"'Rubik',sans-serif" }}>Max Distance</span>
            <span style={{ fontSize:13,color:"#00E09A",fontFamily:"'JetBrains Mono',monospace",fontWeight:500 }}>{maxDist} km</span>
          </div>
          <div className="relative h-2 rounded-full" style={{ background:"rgba(255,255,255,0.08)" }}>
            <div className="absolute left-0 top-0 h-2 rounded-full" style={{ width:`${(maxDist/20)*100}%`,background:"linear-gradient(to right,#00E09A,#2B65FF)" }} />
            <input type="range" min={1} max={20} value={maxDist} onChange={(e)=>setMaxDist(+e.target.value)}
              className="absolute inset-0 w-full opacity-0 cursor-pointer" style={{ height:"100%" }} />
          </div>
          <div className="flex justify-between mt-1">
            <span style={{ fontSize:10,color:"#6A7899" }}>1 km</span>
            <span style={{ fontSize:10,color:"#6A7899" }}>20 km</span>
          </div>
        </div>
        <div>
          <div style={{ fontSize:12,fontWeight:600,color:"#A8B4D4",marginBottom:10,fontFamily:"'Rubik',sans-serif" }}>Connector Type</div>
          <div className="flex flex-wrap gap-2">
            {CONN.map((c) => (
              <button key={c} onClick={()=>toggle(connectors,setConnectors,c)} className="rounded-full px-4 py-2"
                style={{ background:connectors.includes(c)?"rgba(43,101,255,0.12)":"rgba(255,255,255,0.04)",border:`1px solid ${connectors.includes(c)?"rgba(43,101,255,0.35)":"rgba(255,255,255,0.08)"}`,fontSize:12,color:connectors.includes(c)?"#2B65FF":"#6A7899",fontFamily:"'Rubik',sans-serif",cursor:"pointer" }}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)" }}>
          <span style={{ fontSize:13,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>Available Only</span>
          <button onClick={()=>setMinAvail(!minAvail)} className="rounded-full transition-all"
            style={{ width:44,height:26,background:minAvail?"#00E09A":"rgba(255,255,255,0.1)",border:"none",cursor:"pointer",position:"relative" }}>
            <div className="rounded-full absolute top-1 transition-all" style={{ width:18,height:18,background:"white",left:minAvail?22:4,boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }} />
          </button>
        </div>
      </div>
      <div className="mt-auto flex gap-3">
        <button onClick={back} className="flex-1 rounded-2xl py-3" style={{ background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",color:"#A8B4D4",fontSize:14,fontFamily:"'Rubik',sans-serif",cursor:"pointer" }}>
          Reset
        </button>
        <button onClick={next} className="flex-1 rounded-2xl py-3" style={{ background:"#00E09A",color:"#020F08",fontWeight:700,fontSize:14,fontFamily:"'Rubik',sans-serif",border:"none",cursor:"pointer" }}>
          Apply Filters
        </button>
      </div>
    </div>
  );
}

function ChargerDetailsScreen({ next, back }: { next: () => void; back: () => void }) {
  const [selectedPort, setSelectedPort] = useState(0);
  const PORTS = [
    { id:0, type:"CCS DC", power:"150 kW", status:"Available" },
    { id:1, type:"CCS DC", power:"150 kW", status:"In Use" },
    { id:2, type:"Type 2 AC", power:"22 kW", status:"Available" },
  ];
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="relative flex-shrink-0" style={{ height:160,background:"linear-gradient(180deg,#0D1A2E 0%,#07080F 100%)" }}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-3xl flex items-center justify-center" style={{ width:72,height:72,background:"linear-gradient(135deg,rgba(0,224,154,0.15),rgba(43,101,255,0.15))",border:"1px solid rgba(0,224,154,0.2)" }}>
            <Zap size={36} color="#00E09A" fill="rgba(0,224,154,0.2)" />
          </div>
        </div>
        <div className="absolute top-3 left-4"><BackButton onBack={back} /></div>
        <div className="absolute bottom-0 inset-x-0 h-12" style={{ background:"linear-gradient(to top,#07080F,transparent)" }} />
      </div>
      <div className="flex-1 overflow-y-auto px-5 pb-5 flex flex-col gap-4" style={{ scrollbarWidth:"none" }}>
        <div>
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:20,color:"#EDF1FF" }}>Voltline Hub</div>
          <div style={{ fontSize:13,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>Marina Bay Financial Centre, Level B1</div>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1">
              <Star size={12} color="#FFB84C" fill="#FFB84C" />
              <span style={{ fontSize:12,color:"#A8B4D4",fontFamily:"'Rubik',sans-serif" }}>4.9 (312 reviews)</span>
            </div>
            <div className="rounded-full px-2 py-0.5 flex items-center gap-1" style={{ background:"rgba(0,224,154,0.1)" }}>
              <div className="rounded-full" style={{ width:6,height:6,background:"#00E09A",boxShadow:"0 0 5px #00E09A" }} />
              <span style={{ fontSize:11,color:"#00E09A",fontFamily:"'Rubik',sans-serif",fontWeight:500 }}>6/8 Available</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[["$0.35","per kWh"],["24/7","Hours"],["0.4 km","Distance"]].map(([v,l])=>(
            <div key={l} className="rounded-xl p-3 text-center" style={{ background:"#0E1221",border:"1px solid rgba(255,255,255,0.06)" }}>
              <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:16,color:"#00E09A" }}>{v}</div>
              <div style={{ fontSize:10,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{l}</div>
            </div>
          ))}
        </div>
        <div>
          <div style={{ fontSize:12,fontWeight:600,color:"#A8B4D4",marginBottom:8,fontFamily:"'Rubik',sans-serif" }}>Select Port</div>
          <div className="flex flex-col gap-2">
            {PORTS.map((p)=>(
              <button key={p.id} onClick={()=>p.status==="Available"&&setSelectedPort(p.id)}
                className="flex items-center justify-between rounded-xl px-4 py-3"
                style={{ background:selectedPort===p.id?"rgba(0,224,154,0.07)":"rgba(255,255,255,0.03)",border:`1px solid ${selectedPort===p.id?"rgba(0,224,154,0.3)":p.status==="In Use"?"rgba(255,255,255,0.04)":"rgba(255,255,255,0.08)"}`,cursor:p.status==="In Use"?"not-allowed":"pointer",opacity:p.status==="In Use"?0.5:1 }}>
                <div>
                  <div style={{ fontSize:13,fontWeight:500,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>Port {p.id+1} · {p.type}</div>
                  <div style={{ fontSize:11,color:"#6A7899",fontFamily:"'JetBrains Mono',monospace" }}>{p.power}</div>
                </div>
                <div className="rounded-full px-2 py-1" style={{ background:p.status==="Available"?"rgba(0,224,154,0.1)":"rgba(255,69,96,0.1)",fontSize:11,color:p.status==="Available"?"#00E09A":"#FF4560",fontWeight:500,fontFamily:"'Rubik',sans-serif" }}>
                  {p.status}
                </div>
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3 mt-auto">
          <button onClick={next} className="flex-1 rounded-2xl flex items-center justify-center gap-2 py-3.5"
            style={{ background:"rgba(43,101,255,0.12)",border:"1px solid rgba(43,101,255,0.25)",color:"#2B65FF",fontWeight:600,fontSize:14,fontFamily:"'Rubik',sans-serif",cursor:"pointer" }}>
            <Navigation2 size={16} />Navigate
          </button>
          <button onClick={()=>{next();}} className="flex-1 rounded-2xl py-3.5"
            style={{ background:"#00E09A",color:"#020F08",fontWeight:700,fontSize:14,fontFamily:"'Rubik',sans-serif",border:"none",cursor:"pointer" }}>
            Reserve Spot
          </button>
        </div>
      </div>
    </div>
  );
}

function NavigateScreen({ next, back }: { next: () => void; back: () => void }) {
  const [step, setStep] = useState(0);
  const STEPS = ["Head north on Marina Blvd","Turn right onto Raffles Ave","Enter Marina Bay parking B1","Proceed to Voltline charging bay"];
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="relative flex-shrink-0" style={{ height:240,background:"#0D1424" }}>
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 320 240">
          <defs><pattern id="g3" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(100,140,220,0.2)" strokeWidth="0.5"/></pattern></defs>
          <rect width="320" height="240" fill="url(#g3)" />
          <path d="M 60 200 L 60 120 L 200 120 L 200 60" stroke="#00E09A" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="8 4" style={{ filter:"drop-shadow(0 0 6px rgba(0,224,154,0.6))" }} />
          <circle cx="60" cy="200" r="8" fill="#2B65FF" stroke="white" strokeWidth="2" />
          <circle cx="200" cy="60" r="10" fill="#00E09A" stroke="white" strokeWidth="2" style={{ filter:"drop-shadow(0 0 8px rgba(0,224,154,0.7))" }} />
          <text x="210" y="55" fill="#00E09A" fontSize="10" fontFamily="'Rubik',sans-serif">Voltline</text>
          {[{x:60,y:120},{x:200,y:120}].map((p,i)=>(
            <circle key={i} cx={p.x} cy={p.y} r="4" fill="#FFB84C" />
          ))}
        </svg>
        <div className="absolute top-3 left-4"><BackButton onBack={back} /></div>
        <div className="absolute bottom-3 right-3 rounded-xl px-3 py-1.5 flex items-center gap-1" style={{ background:"rgba(14,18,33,0.9)",border:"1px solid rgba(255,255,255,0.08)" }}>
          <Clock size={12} color="#FFB84C" />
          <span style={{ fontSize:11,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif",fontWeight:500 }}>4 min · 0.4 km</span>
        </div>
      </div>
      <div className="flex-1 flex flex-col px-5 py-4 gap-4">
        <div className="rounded-2xl p-4" style={{ background:"#0E1221",border:"1px solid rgba(43,101,255,0.2)" }}>
          <div style={{ fontSize:10,color:"#6A7899",textTransform:"uppercase",letterSpacing:"0.08em",fontFamily:"'Rubik',sans-serif",marginBottom:4 }}>Next turn</div>
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:18,color:"#EDF1FF" }}>{STEPS[step]}</div>
        </div>
        <div className="flex flex-col gap-2">
          {STEPS.map((s,i)=>(
            <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl" style={{ background:i===step?"rgba(0,224,154,0.05)":"transparent",border:i===step?"1px solid rgba(0,224,154,0.15)":"1px solid transparent" }}>
              <div className="rounded-full flex items-center justify-center flex-shrink-0" style={{ width:24,height:24,background:i<step?"#00E09A":i===step?"rgba(0,224,154,0.15)":"rgba(255,255,255,0.05)",border:`1.5px solid ${i<=step?"#00E09A":"rgba(255,255,255,0.1)"}` }}>
                {i<step?<Check size={12} color="#020F08"/>:<span style={{ fontSize:10,color:i===step?"#00E09A":"#6A7899",fontFamily:"'JetBrains Mono',monospace" }}>{i+1}</span>}
              </div>
              <span style={{ fontSize:12,color:i===step?"#EDF1FF":i<step?"#6A7899":"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{s}</span>
            </div>
          ))}
        </div>
        <div className="mt-auto flex gap-3">
          {step < STEPS.length-1 ? (
            <PrimaryBtn label="Next Step" onClick={()=>setStep(step+1)} />
          ) : (
            <PrimaryBtn label="Arrived — Start Charging" onClick={next} icon={<Zap size={15} fill="#020F08" />} />
          )}
        </div>
      </div>
    </div>
  );
}

function StartChargingScreen({ next, back }: { next: () => void; back: () => void }) {
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  return (
    <div className="flex-1 flex flex-col px-6 py-5 gap-5">
      <div className="flex items-center gap-3">
        <BackButton onBack={back} />
        <div>
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:22,color:"#EDF1FF" }}>Start Charging</div>
          <div style={{ fontSize:12,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>Port 1 · CCS DC · 150 kW</div>
        </div>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center gap-6">
        {/* QR Scanner Area */}
        <div className="relative" style={{ width:200,height:200 }}>
          <div className="absolute inset-0 rounded-3xl" style={{ border:"2px solid rgba(0,224,154,0.2)",background:"rgba(0,224,154,0.02)" }} />
          {/* Corner brackets */}
          {[["top-0 left-0","border-t-2 border-l-2 rounded-tl-2xl"],["top-0 right-0","border-t-2 border-r-2 rounded-tr-2xl"],["bottom-0 left-0","border-b-2 border-l-2 rounded-bl-2xl"],["bottom-0 right-0","border-b-2 border-r-2 rounded-br-2xl"]].map(([pos,cls],i)=>(
            <div key={i} className={`absolute ${pos} ${cls} w-8 h-8`} style={{ borderColor:"#00E09A" }} />
          ))}
          {scanned ? (
            <div className="absolute inset-0 flex items-center justify-center flex-col gap-2">
              <CheckCircle size={52} color="#00E09A" fill="rgba(0,224,154,0.1)" />
              <span style={{ fontSize:12,color:"#00E09A",fontFamily:"'Rubik',sans-serif",fontWeight:500 }}>QR Verified</span>
            </div>
          ) : scanning ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full h-0.5 animate-pulse" style={{ background:"rgba(0,224,154,0.6)",boxShadow:"0 0 8px #00E09A" }} />
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center flex-col gap-2">
              <div style={{ display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:3 }}>
                {Array.from({length:25}).map((_,i)=>(
                  <div key={i} className="rounded-sm" style={{ width:12,height:12,background:Math.random()>0.5?"rgba(255,255,255,0.15)":"transparent",border:"1px solid rgba(255,255,255,0.05)" }} />
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="text-center">
          <div style={{ fontSize:14,fontWeight:600,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>
            {scanned?"Ready to charge!":scanning?"Scanning…":"Scan QR code on charger"}
          </div>
          <div style={{ fontSize:12,color:"#6A7899",marginTop:4,fontFamily:"'Rubik',sans-serif" }}>
            {scanned?"Plug in your vehicle and tap Start":scanning?"Hold steady over the QR code":"Point your camera at the charger display"}
          </div>
        </div>
        <div className="w-full flex flex-col gap-3">
          {!scanned ? (
            <button onClick={()=>{setScanning(true);setTimeout(()=>setScanned(true),1500);}}
              className="w-full rounded-2xl flex items-center justify-center gap-2"
              style={{ height:54,background:scanning?"rgba(0,224,154,0.15)":"#00E09A",color:scanning?"#00E09A":"#020F08",fontWeight:700,fontSize:15,fontFamily:"'Rubik',sans-serif",border:scanning?"1px solid rgba(0,224,154,0.3)":"none",cursor:"pointer" }}>
              {scanning?"Scanning…":"Scan QR Code"}
            </button>
          ) : (
            <PrimaryBtn label="Start Charging Session" onClick={next} icon={<Zap size={15} fill="#020F08" />} />
          )}
          <div className="text-center">
            <button onClick={next} style={{ fontSize:12,color:"#6A7899",background:"none",border:"none",cursor:"pointer",fontFamily:"'Rubik',sans-serif" }}>
              Use NFC tap instead
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MonitorChargingScreen({ next, back }: { next: () => void; back: () => void }) {
  const [pct, setPct] = useState(34);
  const [kwh, setKwh] = useState(12.4);
  const [mins, setMins] = useState(38);
  const [cost, setCost] = useState(4.34);
  const [target, setTarget] = useState(80);
  useEffect(()=>{
    const t = setInterval(()=>{
      setPct(p=>Math.min(p+0.5,target));
      setKwh(k=>+(k+0.2).toFixed(1));
      setMins(m=>Math.max(m-1,0));
      setCost(c=>+(c+0.07).toFixed(2));
    },1200);
    return ()=>clearInterval(t);
  },[target]);
  const r=58, circ=2*Math.PI*r, offset=circ-((pct/100)*circ);
  return (
    <div className="flex-1 flex flex-col px-5 py-4 gap-4 overflow-y-auto" style={{ scrollbarWidth:"none" }}>
      <div className="flex items-center gap-3">
        <BackButton onBack={back} />
        <div>
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:20,color:"#EDF1FF" }}>Charging</div>
          <div style={{ fontSize:11,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>Voltline Hub · Port 1 · CCS</div>
        </div>
        <div className="ml-auto rounded-full px-3 py-1 flex items-center gap-1" style={{ background:"rgba(0,224,154,0.1)",border:"1px solid rgba(0,224,154,0.2)" }}>
          <div className="rounded-full animate-pulse" style={{ width:6,height:6,background:"#00E09A" }} />
          <span style={{ fontSize:11,color:"#00E09A",fontWeight:500,fontFamily:"'Rubik',sans-serif" }}>Live</span>
        </div>
      </div>
      {/* SOC Ring */}
      <div className="flex justify-center">
        <div className="relative" style={{ width:148,height:148 }}>
          <svg width="148" height="148" style={{ transform:"rotate(-90deg)" }}>
            <circle cx="74" cy="74" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12"/>
            <circle cx="74" cy="74" r={r} fill="none" stroke="url(#chargeGrad)" strokeWidth="12" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset} style={{ filter:"drop-shadow(0 0 10px rgba(0,224,154,0.5))",transition:"stroke-dashoffset 0.8s ease" }}/>
            <defs>
              <linearGradient id="chargeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00E09A"/>
                <stop offset="100%" stopColor="#2B65FF"/>
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontSize:32,fontWeight:700,color:"#00E09A" }}>{Math.round(pct)}%</div>
            <div style={{ fontSize:10,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>State of Charge</div>
          </div>
        </div>
      </div>
      {/* Stats */}
      <div className="grid grid-cols-2 gap-2">
        {[
          {label:"Power",value:"47.2 kW",icon:Zap,color:"#FFB84C"},
          {label:"Energy Added",value:`${kwh} kWh`,icon:Battery,color:"#2B65FF"},
          {label:"Time Left",value:`${mins} min`,icon:Clock,color:"#A855F7"},
          {label:"Cost So Far",value:`$${cost}`,icon:CreditCard,color:"#00E09A"},
        ].map((s)=>(
          <div key={s.label} className="rounded-2xl p-3" style={{ background:"#141A2E" }}>
            <s.icon size={14} color={s.color}/>
            <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontSize:17,fontWeight:700,color:"#EDF1FF",marginTop:4 }}>{s.value}</div>
            <div style={{ fontSize:10,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{s.label}</div>
          </div>
        ))}
      </div>
      {/* Target SOC */}
      <div className="rounded-2xl p-4" style={{ background:"#0E1221",border:"1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex justify-between items-center mb-2">
          <span style={{ fontSize:12,color:"#A8B4D4",fontFamily:"'Rubik',sans-serif" }}>Charge Target</span>
          <span style={{ fontSize:13,color:"#00E09A",fontFamily:"'JetBrains Mono',monospace",fontWeight:600 }}>{target}%</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={()=>setTarget(t=>Math.max(t-10,pct+10))} className="rounded-lg flex items-center justify-center" style={{ width:28,height:28,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",cursor:"pointer" }}>
            <Minus size={13} color="#EDF1FF"/>
          </button>
          <div className="flex-1 h-2 rounded-full relative" style={{ background:"rgba(255,255,255,0.07)" }}>
            <div className="h-2 rounded-full" style={{ width:`${target}%`,background:"linear-gradient(to right,#00E09A,#2B65FF)" }}/>
          </div>
          <button onClick={()=>setTarget(t=>Math.min(t+10,100))} className="rounded-lg flex items-center justify-center" style={{ width:28,height:28,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",cursor:"pointer" }}>
            <Plus size={13} color="#EDF1FF"/>
          </button>
        </div>
      </div>
      <button onClick={next} className="w-full rounded-2xl flex items-center justify-center gap-2"
        style={{ height:50,background:"rgba(255,69,96,0.1)",border:"1px solid rgba(255,69,96,0.3)",color:"#FF4560",fontWeight:700,fontSize:15,fontFamily:"'Rubik',sans-serif",cursor:"pointer" }}>
        <X size={16}/>Stop Charging
      </button>
    </div>
  );
}

function StopChargingScreen({ next, back }: { next: () => void; back: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 gap-6">
      <div className="rounded-3xl flex items-center justify-center" style={{ width:80,height:80,background:"rgba(255,69,96,0.1)",border:"2px solid rgba(255,69,96,0.3)" }}>
        <AlertCircle size={40} color="#FF4560"/>
      </div>
      <div className="text-center">
        <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:24,color:"#EDF1FF" }}>Stop Session?</div>
        <div style={{ fontSize:13,color:"#6A7899",marginTop:8,lineHeight:1.6,fontFamily:"'Rubik',sans-serif" }}>
          Your vehicle is at <span style={{ color:"#00E09A",fontWeight:600 }}>73%</span> charge.
          Stopping now will end the session and process payment.
        </div>
      </div>
      <div className="w-full rounded-2xl p-4 flex flex-col gap-3" style={{ background:"#0E1221",border:"1px solid rgba(255,255,255,0.07)" }}>
        {[["Energy Delivered","28.6 kWh"],["Session Duration","22 min"],["Current Charge Level","73%"],["Amount Due","$10.01"]].map(([l,v])=>(
          <div key={l} className="flex justify-between">
            <span style={{ fontSize:13,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{l}</span>
            <span style={{ fontSize:13,fontWeight:600,color:"#EDF1FF",fontFamily:"'JetBrains Mono',monospace" }}>{v}</span>
          </div>
        ))}
      </div>
      <div className="w-full flex flex-col gap-3">
        <button onClick={next} className="w-full rounded-2xl flex items-center justify-center gap-2"
          style={{ height:54,background:"#FF4560",color:"white",fontWeight:700,fontSize:15,fontFamily:"'Rubik',sans-serif",border:"none",cursor:"pointer" }}>
          <X size={16}/>Yes, Stop Session
        </button>
        <button onClick={back} className="w-full rounded-2xl"
          style={{ height:50,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.1)",color:"#A8B4D4",fontWeight:500,fontSize:14,fontFamily:"'Rubik',sans-serif",cursor:"pointer" }}>
          Continue Charging
        </button>
      </div>
    </div>
  );
}

function PayScreen({ next, back }: { next: () => void; back: () => void }) {
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(false);
  const handlePay = () => {
    setPaying(true);
    setTimeout(()=>{ setDone(true); setTimeout(next,800); },1800);
  };
  return (
    <div className="flex-1 flex flex-col px-6 py-5 gap-5">
      <div className="flex items-center gap-3">
        <BackButton onBack={back} />
        <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:22,color:"#EDF1FF" }}>Payment</div>
      </div>
      <div className="rounded-3xl p-5 flex flex-col gap-4" style={{ background:"linear-gradient(135deg,#0E1E3C 0%,#0A1428 100%)",border:"1px solid rgba(43,101,255,0.2)" }}>
        <div>
          <div style={{ fontSize:11,color:"rgba(255,255,255,0.4)",textTransform:"uppercase",letterSpacing:"0.08em",fontFamily:"'Rubik',sans-serif" }}>Total Amount</div>
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:38,color:"#EDF1FF",letterSpacing:"-0.01em" }}>$10.01</div>
        </div>
        {[["Energy (28.6 kWh × $0.35)","$10.01"],["Network Fee","$0.00"],["Discount Applied","−$0.00"]].map(([l,v])=>(
          <div key={l} className="flex justify-between" style={{ borderTop:"1px solid rgba(255,255,255,0.06)",paddingTop:8 }}>
            <span style={{ fontSize:12,color:"rgba(255,255,255,0.5)",fontFamily:"'Rubik',sans-serif" }}>{l}</span>
            <span style={{ fontSize:12,color:"#EDF1FF",fontFamily:"'JetBrains Mono',monospace" }}>{v}</span>
          </div>
        ))}
      </div>
      <div className="rounded-2xl p-4 flex items-center gap-3" style={{ background:"#0E1221",border:"1px solid rgba(255,255,255,0.07)" }}>
        <div className="rounded-xl flex items-center justify-center" style={{ width:40,height:40,background:"rgba(43,101,255,0.1)",border:"1px solid rgba(43,101,255,0.2)" }}>
          <CreditCard size={18} color="#2B65FF"/>
        </div>
        <div className="flex-1">
          <div style={{ fontSize:13,fontWeight:500,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>Visa •••• 4242</div>
          <div style={{ fontSize:11,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>Default · expires 09/28</div>
        </div>
        <ChevronRight size={16} color="#6A7899"/>
      </div>
      <div className="flex items-center gap-2 rounded-2xl px-4 py-3" style={{ background:"rgba(0,224,154,0.05)",border:"1px solid rgba(0,224,154,0.1)" }}>
        <Shield size={14} color="#00E09A"/>
        <span style={{ fontSize:12,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>Secured by Stripe · 256-bit encryption</span>
      </div>
      <div className="mt-auto">
        {done ? (
          <div className="w-full rounded-2xl flex items-center justify-center gap-2 h-14" style={{ background:"#00E09A" }}>
            <CheckCircle size={20} color="#020F08"/>
            <span style={{ fontWeight:700,fontSize:16,color:"#020F08",fontFamily:"'Rubik',sans-serif" }}>Payment Successful</span>
          </div>
        ) : (
          <button onClick={handlePay} disabled={paying} className="w-full rounded-2xl flex items-center justify-center gap-2 h-14 transition-all"
            style={{ background:paying?"rgba(0,224,154,0.3)":"#00E09A",color:paying?"rgba(2,15,8,0.6)":"#020F08",fontWeight:700,fontSize:16,fontFamily:"'Rubik',sans-serif",border:"none",cursor:paying?"wait":"pointer" }}>
            {paying?<div className="rounded-full border-2 border-t-transparent animate-spin" style={{ width:18,height:18,borderColor:"rgba(2,15,8,0.4)",borderTopColor:"transparent" }}/>:<Lock size={16}/>}
            {paying?"Processing…":"Pay $10.01"}
          </button>
        )}
      </div>
    </div>
  );
}

function ReceiptScreen({ next, back }: { next: () => void; back: () => void }) {
  return (
    <div className="flex-1 flex flex-col px-5 py-5 gap-4 overflow-y-auto" style={{ scrollbarWidth:"none" }}>
      <div className="text-center">
        <div className="mx-auto rounded-full flex items-center justify-center mb-3" style={{ width:60,height:60,background:"rgba(0,224,154,0.12)",border:"2px solid rgba(0,224,154,0.3)" }}>
          <Receipt size={28} color="#00E09A"/>
        </div>
        <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:22,color:"#EDF1FF" }}>Receipt</div>
        <div style={{ fontSize:12,color:"#6A7899",fontFamily:"'Rubik',sans-serif",marginTop:2 }}>Session #VL-20260630-4829</div>
      </div>
      <div className="rounded-2xl overflow-hidden" style={{ border:"1px solid rgba(255,255,255,0.07)" }}>
        <div className="px-4 py-3" style={{ background:"rgba(0,224,154,0.06)",borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontSize:11,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>Jun 30, 2026 · 14:22–14:44</div>
          <div style={{ fontSize:13,fontWeight:600,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif",marginTop:1 }}>Voltline Hub — Marina Bay · Port 1</div>
        </div>
        {[
          ["Energy Delivered","28.6 kWh"],
          ["Peak Power","47.2 kW"],
          ["Duration","22 minutes"],
          ["Charger Type","CCS DC · 150 kW"],
          ["Connector","CCS Combo 2"],
          ["Rate","$0.35 / kWh"],
          ["Payment","Visa •••• 4242"],
        ].map(([l,v],i)=>(
          <div key={l} className="flex justify-between px-4 py-3" style={{ borderBottom:i<6?"1px solid rgba(255,255,255,0.05)":"none",background:"#0E1221" }}>
            <span style={{ fontSize:12,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{l}</span>
            <span style={{ fontSize:12,color:"#EDF1FF",fontFamily:"'JetBrains Mono',monospace" }}>{v}</span>
          </div>
        ))}
        <div className="flex justify-between px-4 py-3" style={{ background:"rgba(0,224,154,0.05)",borderTop:"1px solid rgba(0,224,154,0.12)" }}>
          <span style={{ fontSize:14,fontWeight:700,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>Total Paid</span>
          <span style={{ fontSize:14,fontWeight:700,color:"#00E09A",fontFamily:"'Chakra Petch',sans-serif" }}>$10.01</span>
        </div>
      </div>
      <div className="rounded-2xl p-3 flex items-center justify-between" style={{ background:"#141A2E",border:"1px solid rgba(255,255,255,0.05)" }}>
        <div>
          <div style={{ fontSize:11,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>CO₂ Saved vs. Petrol</div>
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontSize:15,fontWeight:700,color:"#00E09A" }}>−5.4 kg CO₂</div>
        </div>
        <div style={{ fontSize:22 }}>🌱</div>
      </div>
      <div className="flex gap-2">
        <button className="flex-1 rounded-xl py-3 flex items-center justify-center gap-2" style={{ background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",color:"#A8B4D4",fontSize:13,fontFamily:"'Rubik',sans-serif",cursor:"pointer" }}>
          <Mail size={14}/>Email
        </button>
        <button className="flex-1 rounded-xl py-3 flex items-center justify-center gap-2" style={{ background:"rgba(43,101,255,0.08)",border:"1px solid rgba(43,101,255,0.2)",color:"#2B65FF",fontSize:13,fontFamily:"'Rubik',sans-serif",cursor:"pointer" }}>
          <Phone size={14}/>Share
        </button>
      </div>
      <PrimaryBtn label="Done" onClick={next}/>
    </div>
  );
}

function DoneScreen({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 gap-8">
      <div className="relative">
        <div className="rounded-full flex items-center justify-center" style={{ width:100,height:100,background:"rgba(0,224,154,0.1)",border:"2px solid rgba(0,224,154,0.3)",boxShadow:"0 0 48px rgba(0,224,154,0.2)" }}>
          <CheckCircle size={52} color="#00E09A" fill="rgba(0,224,154,0.1)"/>
        </div>
        <div className="absolute -right-1 -top-1 rounded-full flex items-center justify-center" style={{ width:32,height:32,background:"#FFB84C",boxShadow:"0 0 12px rgba(255,184,76,0.5)" }}>
          <Star size={16} color="#020F08" fill="#020F08"/>
        </div>
      </div>
      <div className="text-center">
        <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:28,color:"#EDF1FF" }}>All Charged Up!</div>
        <div style={{ fontSize:14,color:"#6A7899",marginTop:8,lineHeight:1.6,fontFamily:"'Rubik',sans-serif" }}>
          Great session, Aisha. Your Tesla Model 3<br/>is now at <span style={{ color:"#00E09A",fontWeight:600 }}>73% charge</span> — ready to go.
        </div>
      </div>
      <div className="w-full grid grid-cols-3 gap-3">
        {[["28.6 kWh","Delivered"],["22 min","Duration"],["73%","Final SoC"]].map(([v,l])=>(
          <div key={l} className="rounded-2xl p-3 text-center" style={{ background:"#0E1221",border:"1px solid rgba(255,255,255,0.07)" }}>
            <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:15,color:"#00E09A" }}>{v}</div>
            <div style={{ fontSize:10,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{l}</div>
          </div>
        ))}
      </div>
      <div className="w-full rounded-2xl p-4 flex items-center gap-3" style={{ background:"rgba(0,224,154,0.05)",border:"1px solid rgba(0,224,154,0.12)" }}>
        <span style={{ fontSize:14,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>Rate this session</span>
        <div className="flex gap-1 ml-auto">
          {[1,2,3,4,5].map((s)=>(
            <Star key={s} size={20} color={s<=4?"#FFB84C":"rgba(255,255,255,0.2)"} fill={s<=4?"#FFB84C":"none"}/>
          ))}
        </div>
      </div>
      <div className="w-full flex flex-col gap-3">
        <PrimaryBtn label="Back to Home" onClick={onRestart} icon={<Home size={15}/>}/>
        <button onClick={onRestart} className="w-full text-center" style={{ background:"none",border:"none",cursor:"pointer",fontSize:12,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>
          Find another station
        </button>
      </div>
    </div>
  );
}

// ──────────────── PROGRESS BAR ────────────────

function ProgressDots({ current }: { current: Screen }) {
  const idx = SCREEN_ORDER.indexOf(current);
  if (idx <= 0) return null;
  const total = SCREEN_ORDER.length - 1;
  const pct = ((idx) / total) * 100;
  return (
    <div className="px-5 py-2 flex-shrink-0" style={{ background:"rgba(7,8,15,0.6)" }}>
      <div className="h-1 rounded-full" style={{ background:"rgba(255,255,255,0.07)" }}>
        <div className="h-1 rounded-full transition-all duration-500" style={{ width:`${pct}%`,background:"linear-gradient(to right,#00E09A,#2B65FF)",boxShadow:"0 0 6px rgba(0,224,154,0.5)" }}/>
      </div>
      <div className="flex justify-between mt-1">
        <span style={{ fontSize:10,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>Step {idx} of {total}</span>
        <span style={{ fontSize:10,color:"#00E09A",fontFamily:"'JetBrains Mono',monospace" }}>{Math.round(pct)}%</span>
      </div>
    </div>
  );
}

// ──────────────── BOTTOM NAV ────────────────

function BottomNav({ current, go }: { current: Screen; go: (s: Screen) => void }) {
  const TABS: { id: Screen; label: string; icon: React.ComponentType<{ size?: number; color?: string; fill?: string }> }[] = [
    { id:"find-charger", label:"Map", icon:MapPin },
    { id:"monitor-charging", label:"Session", icon:Zap },
    { id:"receipt", label:"History", icon:Receipt },
    { id:"add-vehicle", label:"Profile", icon:User },
  ];
  const mainScreens: Screen[] = ["find-charger","filter-chargers","charger-details","navigate","start-charging","monitor-charging","stop-charging","pay","receipt","done"];
  if (!mainScreens.includes(current)) return null;
  return (
    <div className="flex-shrink-0 flex items-center justify-around px-2 py-2" style={{ background:"#0A0C16",borderTop:"1px solid rgba(255,255,255,0.07)",height:60 }}>
      {TABS.map(({ id, label, icon: Icon })=>{
        const active = current === id;
        return (
          <button key={id} onClick={()=>go(id)} className="flex flex-col items-center gap-1 flex-1" style={{ background:"none",border:"none",cursor:"pointer" }}>
            <Icon size={20} color={active?"#00E09A":"#3A4560"} fill={active?"rgba(0,224,154,0.1)":"none"}/>
            <span style={{ fontSize:10,color:active?"#00E09A":"#3A4560",fontFamily:"'Rubik',sans-serif",fontWeight:active?600:400 }}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ──────────────── MAIN ────────────────

export default function App() {
  const [screen, setScreen] = useState<Screen>("splash");
  const next = () => {
    const idx = SCREEN_ORDER.indexOf(screen);
    if (idx < SCREEN_ORDER.length - 1) setScreen(SCREEN_ORDER[idx + 1]);
  };
  const back = () => {
    const idx = SCREEN_ORDER.indexOf(screen);
    if (idx > 0) setScreen(SCREEN_ORDER[idx - 1]);
  };

  const renderScreen = () => {
    switch (screen) {
      case "splash":          return <SplashScreen next={next}/>;
      case "signup":          return <SignUpScreen next={next}/>;
      case "add-vehicle":     return <AddVehicleScreen next={next} back={back}/>;
      case "add-payment":     return <AddPaymentScreen next={next} back={back}/>;
      case "find-charger":    return <FindChargerScreen next={next} back={back} onFilter={()=>setScreen("filter-chargers")}/>;
      case "filter-chargers": return <FilterChargersScreen next={()=>setScreen("find-charger")} back={()=>setScreen("find-charger")}/>;
      case "charger-details": return <ChargerDetailsScreen next={next} back={back}/>;
      case "navigate":        return <NavigateScreen next={next} back={back}/>;
      case "start-charging":  return <StartChargingScreen next={next} back={back}/>;
      case "monitor-charging":return <MonitorChargingScreen next={next} back={back}/>;
      case "stop-charging":   return <StopChargingScreen next={next} back={back}/>;
      case "pay":             return <PayScreen next={next} back={back}/>;
      case "receipt":         return <ReceiptScreen next={next} back={back}/>;
      case "done":            return <DoneScreen onRestart={()=>setScreen("find-charger")}/>;
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center py-8"
      style={{
        background:"#04050A",
        fontFamily:"'Rubik',sans-serif",
        backgroundImage:"radial-gradient(ellipse 60% 50% at 50% 0%,rgba(0,224,154,0.07) 0%,transparent 60%)",
      }}
    >
      {/* Screen label */}
      <div className="hidden lg:flex flex-col gap-2 mr-8 w-40">
        {SCREEN_ORDER.filter(s=>s!=="splash").map((s)=>(
          <button key={s} onClick={()=>setScreen(s)}
            className="text-left rounded-lg px-3 py-1.5 transition-all"
            style={{ background:screen===s?"rgba(0,224,154,0.08)":"transparent",border:screen===s?"1px solid rgba(0,224,154,0.2)":"1px solid transparent",cursor:"pointer",fontSize:11,color:screen===s?"#00E09A":"#3A4560",fontFamily:"'Rubik',sans-serif",fontWeight:screen===s?600:400,textTransform:"capitalize" }}>
            {s.replace(/-/g," ")}
          </button>
        ))}
      </div>

      {/* Phone */}
      <div
        className="relative flex flex-col overflow-hidden"
        style={{
          width:340,
          height:700,
          borderRadius:44,
          background:"#07080F",
          border:"1.5px solid rgba(255,255,255,0.1)",
          boxShadow:"0 0 0 8px rgba(0,0,0,0.4),0 60px 120px rgba(0,0,0,0.8),0 0 60px rgba(0,224,154,0.05)",
        }}
      >
        {/* Notch */}
        <div className="flex-shrink-0 relative" style={{ height:10 }}>
          <div className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full" style={{ width:90,height:6,background:"rgba(255,255,255,0.08)" }}/>
        </div>
        <StatusBar/>
        <ProgressDots current={screen}/>
        <div className="flex-1 flex flex-col overflow-hidden">
          {renderScreen()}
        </div>
        <BottomNav current={screen} go={setScreen}/>
        {/* Home indicator */}
        <div className="flex justify-center py-2 flex-shrink-0">
          <div className="rounded-full" style={{ width:100,height:4,background:"rgba(255,255,255,0.12)" }}/>
        </div>
      </div>

      {/* Screen nav on right */}
      <div className="hidden lg:flex flex-col gap-3 ml-8">
        <div style={{ fontSize:11,color:"#3A4560",fontFamily:"'Rubik',sans-serif",fontWeight:500,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:4 }}>Flow</div>
        {SCREEN_ORDER.map((s,i)=>(
          <div key={s} className="flex items-center gap-2">
            <div className="rounded-full" style={{ width:6,height:6,background:screen===s?"#00E09A":SCREEN_ORDER.indexOf(screen)>i?"rgba(0,224,154,0.3)":"rgba(255,255,255,0.1)",flexShrink:0 }}/>
            <span style={{ fontSize:10,color:screen===s?"#00E09A":SCREEN_ORDER.indexOf(screen)>i?"rgba(255,255,255,0.3)":"#3A4560",fontFamily:"'Rubik',sans-serif",fontWeight:screen===s?600:400,textTransform:"capitalize" }}>
              {s.replace(/-/g," ")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
