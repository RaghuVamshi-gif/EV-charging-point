import { useState, useEffect, useRef, lazy, Suspense } from "react";
import TripPlanner from "./TripPlanner.tsx";
import Dashboard from "./Dashboard.tsx";
import Welcome from "./Welcome.tsx";
import CloudAccount from "./CloudAccount.tsx";
import PasswordRecovery from "./PasswordRecovery.tsx";
import {cloudEnabled} from "./cloudClient";
import {useCloudLibrary} from "./useCloudLibrary";
import VehicleOnboarding from "./VehiclePicker.tsx";
const ChargerFinder=lazy(()=>import("./ChargerFinder.tsx"));
import {loadGarage,saveGarage,saveVehicle,removeVehicle,selectVehicle,toggleFavorite,rememberTrip,rememberSession,newId} from "./garage.mjs";
const RouteMap = lazy(()=>import("./RouteMap.tsx"));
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
  | "done"
  | "trip-planner"
  | "route-map"
  | "dashboard"
  | "demo-charger"
  | "cloud-account";

const SCREEN_ORDER: Screen[] = [
  "splash","signup","add-vehicle","add-payment","demo-charger",
  "filter-chargers","charger-details","navigate","start-charging",
  "monitor-charging","stop-charging","pay","receipt","done",
];

type Station = { name:string; dist:string; available:number; total:number; speed:string; rating:number; rate:number; connector:string; power:number; address:string };
const STATIONS:Station[]=[
{name:"Voltline Hub - Marina Bay",dist:"0.4 km",available:6,total:8,speed:"150 kW DC",rating:4.9,rate:0.35,connector:"CCS",power:150,address:"Marina Bay Financial Centre, Level B1"},
{name:"GreenCharge Plaza",dist:"1.1 km",available:2,total:4,speed:"50 kW AC",rating:4.5,rate:0.28,connector:"Type 2",power:50,address:"GreenCharge Plaza, parking"},
{name:"Voltline Express - Orchard",dist:"2.3 km",available:10,total:12,speed:"350 kW DC",rating:4.8,rate:0.42,connector:"CCS",power:350,address:"Orchard Road, charging bay"},
{name:"EcoPoint Charging",dist:"3.0 km",available:0,total:6,speed:"22 kW AC",rating:4.2,rate:0.22,connector:"Type 2",power:22,address:"EcoPoint car park"}];
type Filters={speed:string[];maxDist:number;minAvail:boolean;connectors:string[]};
const defaults:Filters={speed:[],maxDist:20,minAvail:false,connectors:[]};
type Session={pct:number;kwh:number;minutes:number;target:number};
const fresh=():Session=>({pct:34,kwh:0,minutes:0,target:80});
const dollars=(n:number)=>"$"+n.toFixed(2);
const total=(session:Session,station:Station)=>dollars(session.kwh*station.rate);
const portText=(station:Station,port:number)=>"Port "+(port+1)+" · "+station.connector+" · "+station.power+" kW";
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
      aria-label="Go back"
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
          aria-label={label || placeholder}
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

function SignUpScreen({ next,demo }: { next: () => void;demo:()=>void }) {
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
          {tab === "signup" ? "Demo only. Use fictional details, not real credentials." : "Preview login using fictional details."}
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
            This is a simulated sign-up. No account is created.
          </span>
        </div>
      )}
      <div className="mt-auto">
        <PrimaryBtn label={tab === "signup" ? "Preview Sign Up" : "Preview Sign In"} onClick={next} disabled={!email.includes("@") || pass.length<6 || (tab==="signup"&&!name.trim())} />
        <div className="text-center mt-4">
          <span style={{ fontSize: 12, color: "#6A7899", fontFamily: "'Rubik', sans-serif" }}>No account required. </span>
          <button onClick={demo} style={{fontSize:14,color:"#00E09A",fontWeight:600}}>Try Demo</button>
        </div>
      </div>
    </div>
  );
}

function AddVehicleScreen({ next, back }: { next: (v?:any) => void; back: () => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [query,setQuery]=useState("");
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
        <input aria-label="Search make or model" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search make or model…" className="w-full rounded-2xl outline-none"
          style={{ height: 46, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#EDF1FF", fontSize: 13, fontFamily: "'Rubik', sans-serif", paddingLeft: 42 }} />
      </div>
      <div className="flex flex-col gap-3">
        {VEHICLES.filter(v=>(v.brand+" "+v.model).toLowerCase().includes(query.toLowerCase())).map((v) => (
          <button key={v.id} onClick={() => setSelected(v.id)}
            className="rounded-2xl p-4 flex items-center gap-4 transition-all text-left"
            style={{ background: selected === v.id ? "rgba(0,224,154,0.07)" : "rgba(255,255,255,0.03)", border: `1.5px solid ${selected === v.id ? "rgba(0,224,154,0.35)" : "rgba(255,255,255,0.07)"}`, cursor: "pointer" }}>
            <Car size={28} color="#00E09A"/>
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
        <PrimaryBtn label="Continue" onClick={()=>next(VEHICLES.find(v=>v.id===selected))} disabled={!selected} />
        <button onClick={()=>next()} style={{ width: "100%", marginTop: 12, background: "none", border: "none", cursor: "pointer", fontSize: 13, color: "#6A7899", fontFamily: "'Rubik', sans-serif" }}>
          Skip for now
        </button>
      </div>
    </div>
  );
}

function AddPaymentScreen({ next, back }: { next: () => void; back: () => void }) {
  const cardNum="•••• •••• •••• 4242", expiry="09/28", name="Demo Driver";
  return (
    <div className="flex-1 flex flex-col px-6 gap-5 overflow-y-auto pb-6" style={{ scrollbarWidth: "none" }}>
      <div className="flex items-center gap-3">
        <BackButton onBack={back} />
        <div>
          <div style={{ fontFamily: "'Chakra Petch', sans-serif", fontWeight: 700, fontSize: 22, color: "#EDF1FF" }}>Add Payment</div>
          <div style={{ fontSize: 12, color: "#6A7899", fontFamily: "'Rubik', sans-serif" }}>Sample card for a simulated session</div>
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
      <p className="text-sm text-slate-400">No real card details are required.</p>
      <div className="flex items-center gap-2 rounded-2xl px-4 py-3" style={{ background: "rgba(0,224,154,0.05)", border: "1px solid rgba(0,224,154,0.12)" }}>
        <Shield size={14} color="#00E09A" />
        <span style={{ fontSize: 12, color: "#6A7899", fontFamily: "'Rubik', sans-serif" }}>Simulated payment · no money is charged</span>
      </div>
      <div className="mt-auto">
        <PrimaryBtn label="Use Demo Card" onClick={next} icon={<Lock size={15} />} />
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

function FindChargerScreen({ onSelect,onFilter,filters }: {onSelect:(station:Station)=>void;onFilter:()=>void;filters:Filters}) {
  const [query,setQuery]=useState("");
  const results=STATIONS.filter(st=>st.name.toLowerCase().includes(query.toLowerCase())&&parseFloat(st.dist)<=filters.maxDist&&(!filters.minAvail||st.available>0)&&(!filters.connectors.length||filters.connectors.includes(st.connector))&&(!filters.speed.length||filters.speed.includes(st.speed.endsWith("DC")?"DC Fast":"AC Level 2")));
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-4 py-2 text-xs text-amber-300">CHARGING SIMULATOR · FICTIONAL STATIONS</div>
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
            <input aria-label="Search charging stations" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search charging stations…" className="w-full min-w-0 bg-transparent text-xs text-white outline-none"/>
          </div>
          <button aria-label="Filter chargers" onClick={onFilter} className="rounded-xl flex items-center justify-center" style={{ width:38,height:38,background:"rgba(14,18,33,0.9)",border:"1px solid rgba(0,224,154,0.3)",cursor:"pointer" }}>
            <SlidersHorizontal size={14} color="#00E09A" />
          </button>
        </div>
      </div>
      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3" style={{ scrollbarWidth:"none" }}>
        <div className="flex items-center justify-between mb-1">
          <span style={{ fontSize:12,fontWeight:600,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>Nearby Stations</span>
          <span style={{ fontSize:11,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{results.length} found</span>
        </div>
        {results.length===0&&<p className="text-sm text-slate-400">No matching stations. Change the search or filters.</p>}
        {results.map((s,i) => (
          <button key={s.name} onClick={()=>onSelect(s)} className="rounded-2xl p-4 text-left w-full transition-all"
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
              <span style={{ fontSize:12,fontFamily:"'JetBrains Mono',monospace",color:"#A8B4D4" }}>{dollars(s.rate)}/kWh</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function FilterChargersScreen({ apply,back,filters }: {apply:(f:Filters)=>void;back:()=>void;filters:Filters}) {
  const [speed, setSpeed] = useState<string[]>(filters.speed);
  const [maxDist, setMaxDist] = useState(filters.maxDist);
  const [minAvail, setMinAvail] = useState(filters.minAvail);
  const [connectors, setConnectors] = useState<string[]>(filters.connectors);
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
              <button key={s} aria-pressed={speed.includes(s)} onClick={() => toggle(speed,setSpeed,s)} className="flex items-center justify-between rounded-xl px-4 py-3"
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
            <input aria-label="Maximum distance" type="range" min={1} max={20} value={maxDist} onChange={(e)=>setMaxDist(+e.target.value)}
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
              <button key={c} aria-pressed={connectors.includes(c)} onClick={()=>toggle(connectors,setConnectors,c)} className="rounded-full px-4 py-2"
                style={{ background:connectors.includes(c)?"rgba(43,101,255,0.12)":"rgba(255,255,255,0.04)",border:`1px solid ${connectors.includes(c)?"rgba(43,101,255,0.35)":"rgba(255,255,255,0.08)"}`,fontSize:12,color:connectors.includes(c)?"#2B65FF":"#6A7899",fontFamily:"'Rubik',sans-serif",cursor:"pointer" }}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)" }}>
          <span style={{ fontSize:13,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>Available Only</span>
          <button aria-label="Available only" aria-pressed={minAvail} onClick={()=>setMinAvail(!minAvail)} className="rounded-full transition-all"
            style={{ width:44,height:26,background:minAvail?"#00E09A":"rgba(255,255,255,0.1)",border:"none",cursor:"pointer",position:"relative" }}>
            <div className="rounded-full absolute top-1 transition-all" style={{ width:18,height:18,background:"white",left:minAvail?22:4,boxShadow:"0 1px 4px rgba(0,0,0,0.3)" }} />
          </button>
        </div>
      </div>
      <div className="mt-auto flex gap-3">
        <button onClick={()=>{setSpeed([]);setMaxDist(20);setMinAvail(false);setConnectors([])}} className="flex-1 rounded-2xl py-3" style={{ background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",color:"#A8B4D4",fontSize:14,fontFamily:"'Rubik',sans-serif",cursor:"pointer" }}>
          Reset
        </button>
        <button onClick={()=>apply({speed,maxDist,minAvail,connectors})} className="flex-1 rounded-2xl py-3" style={{ background:"#00E09A",color:"#020F08",fontWeight:700,fontSize:14,fontFamily:"'Rubik',sans-serif",border:"none",cursor:"pointer" }}>
          Apply Filters
        </button>
      </div>
    </div>
  );
}

function ChargerDetailsScreen({next,back,station,selectedPort,setSelectedPort}:{next:()=>void;back:()=>void;station:Station;selectedPort:number;setSelectedPort:(port:number)=>void}) {
  const [reserved,setReserved]=useState(false);
  const PORTS=Array.from({length:station.total},(_,id)=>({id,type:station.connector,power:station.power+" kW",status:id<station.available?"Available":"In Use"}));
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
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:20,color:"#EDF1FF" }}>{station.name}</div>
          <div style={{ fontSize:13,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{station.address}</div>
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1">
              <Star size={12} color="#FFB84C" fill="#FFB84C" />
              <span style={{ fontSize:12,color:"#A8B4D4",fontFamily:"'Rubik',sans-serif" }}>{station.rating}</span>
            </div>
            <div className="rounded-full px-2 py-0.5 flex items-center gap-1" style={{ background:"rgba(0,224,154,0.1)" }}>
              <div className="rounded-full" style={{ width:6,height:6,background:"#00E09A",boxShadow:"0 0 5px #00E09A" }} />
              <span style={{ fontSize:11,color:"#00E09A",fontFamily:"'Rubik',sans-serif",fontWeight:500 }}>{station.available}/{station.total} Available</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[[dollars(station.rate),"per kWh"],["24/7","Hours"],[station.dist,"Distance"]].map(([v,l])=>(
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
              <button key={p.id} aria-pressed={selectedPort===p.id&&p.status==="Available"} disabled={p.status!=="Available"} onClick={()=>{setSelectedPort(p.id);setReserved(false)}}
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
        {reserved&&<p role="status" className="text-xs text-emerald-300">Demo spot reserved. No real reservation was made. Select Navigate to continue.</p>}
        <div className="flex gap-3 mt-auto">
          <button disabled={!station.available} onClick={next} className="flex-1 rounded-2xl flex items-center justify-center gap-2 py-3.5"
            style={{ background:"rgba(43,101,255,0.12)",border:"1px solid rgba(43,101,255,0.25)",color:"#2B65FF",fontWeight:600,fontSize:14,fontFamily:"'Rubik',sans-serif",cursor:"pointer" }}>
            <Navigation2 size={16} />Navigate
          </button>
          <button disabled={!station.available||reserved} onClick={()=>setReserved(true)} className="flex-1 rounded-2xl py-3.5"
            style={{ background:"#00E09A",color:"#020F08",fontWeight:700,fontSize:14,fontFamily:"'Rubik',sans-serif",border:"none",cursor:"pointer" }}>
            {reserved?"Demo reserved":"Reserve demo spot"}
          </button>
        </div>
      </div>
    </div>
  );
}

function NavigateScreen({next,back,station}:{next:()=>void;back:()=>void;station:Station}) {
  const [step, setStep] = useState(0);
  const STEPS=["Start simulated route","Follow route preview","Reach "+station.address,"Proceed to "+station.name];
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
          <span style={{ fontSize:11,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif",fontWeight:500 }}>{Math.max(2,Math.ceil(parseFloat(station.dist)*4))} min · {station.dist}</span>
        </div>
      </div>
      <div className="flex-1 min-h-0 flex flex-col px-5 py-4 gap-4 overflow-y-auto">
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

function StartChargingScreen({next,back,station,port}:{next:()=>void;back:()=>void;station:Station;port:number}) {
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  useEffect(()=>{if(!scanning)return;const timer=setTimeout(()=>{setScanned(true);setScanning(false)},1500);return ()=>clearTimeout(timer)},[scanning]);
  return (
    <div className="flex-1 min-h-0 flex flex-col px-6 py-5 gap-5 overflow-y-auto">
      <div className="flex items-center gap-3">
        <BackButton onBack={back} />
        <div>
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:22,color:"#EDF1FF" }}>Start Charging</div>
          <div style={{ fontSize:12,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{portText(station,port)}</div>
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
                  <div key={i} className="rounded-sm" style={{ width:12,height:12,background:i%3!==1?"rgba(255,255,255,0.15)":"transparent",border:"1px solid rgba(255,255,255,0.05)" }} />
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
            {scanned?"Plug in your vehicle and tap Start":scanning?"Hold steady over the QR code":"Preview a simulated QR scan"}
          </div>
        </div>
        <div className="w-full flex flex-col gap-3">
          {!scanned ? (
            <button disabled={scanning} onClick={()=>setScanning(true)}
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

function MonitorChargingScreen({next,back,station,port,session,setSession}:{next:()=>void;back:()=>void;station:Station;port:number;session:Session;setSession:React.Dispatch<React.SetStateAction<Session>>}) {
 const {pct,kwh,target}=session;
 const cost=total(session,station), mins=Math.max(0,Math.ceil((target-pct)*2));
 useEffect(()=>{const timer=setInterval(()=>setSession(old=>{const delta=Math.min(0.5,Math.max(0,old.target-old.pct));return delta===0?old:{...old,pct:old.pct+delta,kwh:+(old.kwh+delta*0.4).toFixed(1),minutes:old.minutes+1}}),1200);return ()=>clearInterval(timer)},[setSession]);
 const setTarget=(fn:(n:number)=>number)=>setSession(old=>({...old,target:Math.max(Math.ceil(old.pct),Math.min(100,fn(old.target)))}));
  const r=58, circ=2*Math.PI*r, offset=circ-((pct/100)*circ);
  return (
    <div className="flex-1 flex flex-col px-5 py-4 gap-4 overflow-y-auto" style={{ scrollbarWidth:"none" }}>
      <div className="flex items-center gap-3">
        <BackButton onBack={back} />
        <div>
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:20,color:"#EDF1FF" }}>Charging</div>
          <div style={{ fontSize:11,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{station.name} · {portText(station,port)}</div>
        </div>
        <div className="ml-auto rounded-full px-3 py-1 flex items-center gap-1" style={{ background:"rgba(0,224,154,0.1)",border:"1px solid rgba(0,224,154,0.2)" }}>
          <div className="rounded-full animate-pulse" style={{ width:6,height:6,background:"#00E09A" }} />
          <span style={{ fontSize:11,color:"#00E09A",fontWeight:500,fontFamily:"'Rubik',sans-serif" }}>{pct>=target?"Target reached":"Demo"}</span>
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
          {label:"Power",value:(pct>=target?0:Math.min(station.power,47.2))+" kW",icon:Zap,color:"#FFB84C"},
          {label:"Energy Added",value:`${kwh} kWh`,icon:Battery,color:"#2B65FF"},
          {label:"Time Left",value:`${mins} min`,icon:Clock,color:"#A855F7"},
          {label:"Cost So Far",value:cost,icon:CreditCard,color:"#00E09A"},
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
          <button aria-label="Decrease charge target" onClick={()=>setTarget(t=>Math.max(t-10,Math.ceil(pct)))} className="rounded-lg flex items-center justify-center" style={{ width:28,height:28,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",cursor:"pointer" }}>
            <Minus size={13} color="#EDF1FF"/>
          </button>
          <div className="flex-1 h-2 rounded-full relative" style={{ background:"rgba(255,255,255,0.07)" }}>
            <div className="h-2 rounded-full" style={{ width:`${target}%`,background:"linear-gradient(to right,#00E09A,#2B65FF)" }}/>
          </div>
          <button aria-label="Increase charge target" onClick={()=>setTarget(t=>Math.min(t+10,100))} className="rounded-lg flex items-center justify-center" style={{ width:28,height:28,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",cursor:"pointer" }}>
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

function StopChargingScreen({next,back,station,session}:{next:()=>void;back:()=>void;station:Station;session:Session}) {
  return (
    <div className="flex-1 min-h-0 flex flex-col items-center px-6 py-4 gap-6 overflow-y-auto">
      <div className="rounded-3xl flex items-center justify-center" style={{ width:80,height:80,background:"rgba(255,69,96,0.1)",border:"2px solid rgba(255,69,96,0.3)" }}>
        <AlertCircle size={40} color="#FF4560"/>
      </div>
      <div className="text-center">
        <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:24,color:"#EDF1FF" }}>Stop Session?</div>
        <div style={{ fontSize:13,color:"#6A7899",marginTop:8,lineHeight:1.6,fontFamily:"'Rubik',sans-serif" }}>
          Your vehicle is at <span style={{ color:"#00E09A",fontWeight:600 }}>{Math.round(session.pct)}%</span> charge.
          Stopping now will end the session and process payment.
        </div>
      </div>
      <div className="w-full rounded-2xl p-4 flex flex-col gap-3" style={{ background:"#0E1221",border:"1px solid rgba(255,255,255,0.07)" }}>
        {[["Energy Delivered",session.kwh+" kWh"],["Session Duration",session.minutes+" min"],["Current Charge Level",Math.round(session.pct)+"%"],["Amount Due",total(session,station)]].map(([l,v])=>(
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

function PayScreen({next,back,station,session}:{next:()=>void;back:()=>void;station:Station;session:Session}) {
  const [paying, setPaying] = useState(false);
  const [done, setDone] = useState(false);
  const handlePay=()=>setPaying(true);
  useEffect(()=>{if(!paying)return;const timer=setTimeout(()=>setDone(true),1000);return ()=>clearTimeout(timer)},[paying]);
  useEffect(()=>{if(!done)return;const timer=setTimeout(next,700);return ()=>clearTimeout(timer)},[done,next]);
  return (
    <div className="flex-1 min-h-0 flex flex-col px-6 py-5 gap-5 overflow-y-auto">
      <div className="flex items-center gap-3">
        <BackButton onBack={back} />
        <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:22,color:"#EDF1FF" }}>Payment</div>
      </div>
      <div className="rounded-3xl p-5 flex flex-col gap-4" style={{ background:"linear-gradient(135deg,#0E1E3C 0%,#0A1428 100%)",border:"1px solid rgba(43,101,255,0.2)" }}>
        <div>
          <div style={{ fontSize:11,color:"rgba(255,255,255,0.4)",textTransform:"uppercase",letterSpacing:"0.08em",fontFamily:"'Rubik',sans-serif" }}>Total Amount</div>
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:38,color:"#EDF1FF",letterSpacing:"-0.01em" }}>{total(session,station)}</div>
        </div>
        {[["Energy ("+session.kwh+" kWh × "+dollars(station.rate)+")",total(session,station)],["Network Fee","$0.00"],["Discount Applied","$0.00"]].map(([l,v])=>(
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
        <span style={{ fontSize:12,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>Demo checkout · no real transaction</span>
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
            {paying?"Processing…":"Simulate payment "+total(session,station)}
          </button>
        )}
      </div>
    </div>
  );
}

function ReceiptScreen({next,station,port,session}:{next:()=>void;station:Station;port:number;session:Session}) {
  return (
    <div className="flex-1 flex flex-col px-5 py-5 gap-4 overflow-y-auto" style={{ scrollbarWidth:"none" }}>
      <div className="text-center">
        <div className="mx-auto rounded-full flex items-center justify-center mb-3" style={{ width:60,height:60,background:"rgba(0,224,154,0.12)",border:"2px solid rgba(0,224,154,0.3)" }}>
          <Receipt size={28} color="#00E09A"/>
        </div>
        <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontWeight:700,fontSize:22,color:"#EDF1FF" }}>Receipt</div>
        <div style={{ fontSize:12,color:"#6A7899",fontFamily:"'Rubik',sans-serif",marginTop:2 }}>Demo session receipt</div>
      </div>
      <div className="rounded-2xl overflow-hidden" style={{ border:"1px solid rgba(255,255,255,0.07)" }}>
        <div className="px-4 py-3" style={{ background:"rgba(0,224,154,0.06)",borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontSize:11,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{new Date().toLocaleDateString()} · simulated session</div>
          <div style={{ fontSize:13,fontWeight:600,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif",marginTop:1 }}>{station.name} · Port {port+1}</div>
        </div>
        {[
          ["Energy Delivered",session.kwh+" kWh"],
          ["Peak Power",Math.min(47.2,station.power)+" kW"],
          ["Duration",session.minutes+" minutes"],
          ["Charger Type",station.speed],
          ["Connector",station.connector],
          ["Rate",dollars(station.rate)+" / kWh"],
          ["Payment","Visa •••• 4242"],
        ].map(([l,v],i)=>(
          <div key={l} className="flex justify-between px-4 py-3" style={{ borderBottom:i<6?"1px solid rgba(255,255,255,0.05)":"none",background:"#0E1221" }}>
            <span style={{ fontSize:12,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>{l}</span>
            <span style={{ fontSize:12,color:"#EDF1FF",fontFamily:"'JetBrains Mono',monospace" }}>{v}</span>
          </div>
        ))}
        <div className="flex justify-between px-4 py-3" style={{ background:"rgba(0,224,154,0.05)",borderTop:"1px solid rgba(0,224,154,0.12)" }}>
          <span style={{ fontSize:14,fontWeight:700,color:"#EDF1FF",fontFamily:"'Rubik',sans-serif" }}>Total Paid</span>
          <span style={{ fontSize:14,fontWeight:700,color:"#00E09A",fontFamily:"'Chakra Petch',sans-serif" }}>{total(session,station)}</span>
        </div>
      </div>
      <div className="rounded-2xl p-3 flex items-center justify-between" style={{ background:"#141A2E",border:"1px solid rgba(255,255,255,0.05)" }}>
        <div>
          <div style={{ fontSize:11,color:"#6A7899",fontFamily:"'Rubik',sans-serif" }}>CO₂ Saved vs. Petrol</div>
          <div style={{ fontFamily:"'Chakra Petch',sans-serif",fontSize:15,fontWeight:700,color:"#00E09A" }}>{(session.kwh*0.19).toFixed(1)} kg CO₂ (illustrative)</div>
        </div>
        <div style={{ fontSize:22 }}>🌱</div>
      </div>
      <button onClick={()=>{const data=["VOLTLINE DEMO RECEIPT",station.name,portText(station,port),session.kwh+" kWh",session.minutes+" minutes","Total: "+total(session,station),"Simulated payment; no money charged"].join("\n");const url=URL.createObjectURL(new Blob([data],{type:"text/plain"}));const link=document.createElement("a");link.href=url;link.download="voltline-demo-receipt.txt";link.click();URL.revokeObjectURL(url)}} className="rounded-xl py-3 text-sm text-emerald-300">Download Demo Receipt</button>
      <PrimaryBtn label="Done" onClick={next}/>
    </div>
  );
}

function DoneScreen({onRestart,session}:{onRestart:()=>void;session:Session}) {
 const [rating,setRating]=useState(0);
  return (
    <div className="flex-1 min-h-0 flex flex-col items-center px-6 py-4 gap-6 overflow-y-auto">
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
          Demo complete. Your sample vehicle<br/>is now at <span style={{ color:"#00E09A",fontWeight:600 }}>{Math.round(session.pct)}% charge</span> — ready to go.
        </div>
      </div>
      <div className="w-full grid grid-cols-3 gap-3">
        {[[session.kwh+" kWh","Delivered"],[session.minutes+" min","Duration"],[Math.round(session.pct)+"%","Final SoC"]].map(([v,l])=>(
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
            <button key={s} aria-label={"Rate "+s+" stars"} aria-pressed={rating===s} onClick={()=>setRating(s)}><Star size={20} color={s<=rating?"#FFB84C":"rgba(255,255,255,0.2)"} fill={s<=rating?"#FFB84C":"none"}/></button>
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
  const [screen,setScreen]=useState<Screen>("splash");
  const [accountMode,setAccountMode]=useState<"signup"|"login">("signup");
  const [accountNotice,setAccountNotice]=useState("");
  const wasSignedIn=useRef(false);
  const [filters,setFilters]=useState<Filters>(defaults);
  const [station,setStation]=useState<Station>(STATIONS[0]);
  const [port,setPort]=useState(0);
  const [session,setSession]=useState<Session>(fresh);
  const [sessionId,setSessionId]=useState(newId);
  const [guestGarage,setGuestGarage]=useState(()=>loadGarage(localStorage));
  const account=useCloudLibrary();
  const garage=account.user?account.garage:guestGarage;
  const setGarage=account.user?account.update:setGuestGarage;
  const [persisted,setPersisted]=useState(true);
  useEffect(()=>setPersisted(saveGarage(localStorage,guestGarage)),[guestGarage]);
  useEffect(()=>{if(account.user){wasSignedIn.current=true;setScreen("dashboard")}else if(wasSignedIn.current&&!account.authChecking){wasSignedIn.current=false;setAccountMode("login");setAccountNotice("Signed out. Sign in again any time.");setScreen("cloud-account")}},[account.user?.id,account.authChecking]);
  useEffect(()=>{const q=new URLSearchParams(window.location.search);const hash=new URLSearchParams(window.location.hash.slice(1));if(q.has("error")||hash.has("error")||q.has("error_code")||hash.has("error_code")){setAccountMode("login");setAccountNotice("The confirmation link could not be used. If your account is already verified, sign in with your registered password.");setScreen("cloud-account")}},[]);
  const active=garage.vehicles.find((v:any)=>v.id===garage.activeVehicleId);
  const addVehicle=(v:any)=>{const candidate={...v,id:v.id||newId()};saveVehicle(garage,candidate);setGarage((old:any)=>saveVehicle(old,candidate))};
  const favorite=(station:any)=>setGarage((old:any)=>toggleFavorite(old,station));
  const addTrip=(trip:any)=>setGarage((old:any)=>rememberTrip(old,trip));
  const paid=()=>{setGarage((old:any)=>rememberSession(old,{id:sessionId,station:station.name,kwh:session.kwh,minutes:session.minutes,cost:session.kwh*station.rate}));go("receipt")};

  const go=(s:Screen)=>setScreen(s);
  const restart=()=>{setSession(fresh());go("demo-charger")};
  const start=()=>{setSession(fresh());setSessionId(newId());go("monitor-charging")};
  const home=()=>{setSession(fresh());go("dashboard")};
  const renderScreen=()=>{
    switch(screen){
      case "dashboard":return <Dashboard garage={garage} onNavigate={go} onSaveVehicle={addVehicle} onSelectVehicle={id=>setGarage((old:any)=>selectVehicle(old,id))} onRemoveVehicle={id=>setGarage((old:any)=>removeVehicle(old,id))} onFavorite={favorite} persisted={persisted} cloudStatus={account.user?account.phase:undefined}/>;
      case "trip-planner":return <TripPlanner back={()=>go("dashboard")} onRouteMap={()=>go("route-map")} vehicle={active} onSaveTrip={addTrip} savedTrips={garage.trips}/>;
      case "route-map":return <Suspense fallback={<div className="p-4 text-emerald-300">Loading route map…</div>}><RouteMap back={()=>go("dashboard")} planner={()=>go("trip-planner")} vehicle={active} favorites={garage.favorites} onFavorite={favorite} onSaveTrip={addTrip}/></Suspense>;
      case "splash":return <SplashScreen next={()=>go("signup")}/>;
      case "signup":return <Welcome next={()=>go("add-vehicle")} demo={home} cloudAccount={cloudEnabled?(mode)=>{setAccountMode(mode);setAccountNotice("");go("cloud-account")}:undefined}/>;
      case "cloud-account":return <CloudAccount initialMode={accountMode} initialNotice={accountNotice||account.message} back={()=>go("signup")}/>;
      case "add-vehicle":return <VehicleOnboarding next={v=>{if(v)addVehicle(v);go("add-payment")}} back={()=>go("signup")}/>;
      case "add-payment":return <AddPaymentScreen next={home} back={()=>go("add-vehicle")}/>;
      case "find-charger":return <Suspense fallback={<div className="p-4 text-emerald-300">Loading mapped chargers...</div>}><ChargerFinder favorites={garage.favorites} onFavorite={favorite} simulator={restart} onBack={()=>go("dashboard")}/></Suspense>;
      case "demo-charger":return <FindChargerScreen filters={filters} onSelect={st=>{setStation(st);setPort(0);go("charger-details")}} onFilter={()=>go("filter-chargers")}/>;
      case "filter-chargers":return <FilterChargersScreen filters={filters} apply={f=>{setFilters(f);go("demo-charger")}} back={()=>go("demo-charger")}/>;
      case "charger-details":return <ChargerDetailsScreen station={station} selectedPort={port} setSelectedPort={setPort} next={()=>go("navigate")} back={()=>go("demo-charger")}/>;
      case "navigate":return <NavigateScreen station={station} next={()=>go("start-charging")} back={()=>go("charger-details")}/>;
      case "start-charging":return <StartChargingScreen station={station} port={port} next={start} back={()=>go("navigate")}/>;
      case "monitor-charging":return <MonitorChargingScreen station={station} port={port} session={session} setSession={setSession} next={()=>go("stop-charging")} back={()=>go("stop-charging")}/>;
      case "stop-charging":return <StopChargingScreen station={station} session={session} next={()=>go("pay")} back={()=>go("monitor-charging")}/>;
      case "pay":return <PayScreen station={station} session={session} next={paid} back={()=>go("stop-charging")}/>;
      case "receipt":return <ReceiptScreen station={station} port={port} session={session} next={()=>go("done")}/>;
      case "done":return <DoneScreen session={session} onRestart={home}/>;
    }
  };
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-2 voltline-shell"
      style={{
        background:"#04050A",
        fontFamily:"'Rubik',sans-serif",
        backgroundImage:"radial-gradient(ellipse 60% 50% at 50% 0%,rgba(0,224,154,0.07) 0%,transparent 60%)",
      }}
    >
      {/* Phone */}
      <div
        className="relative flex flex-col overflow-hidden"
        style={{
          width:["dashboard","route-map","find-charger","signup"].includes(screen)?"min(1120px, 100%)":["trip-planner","add-vehicle"].includes(screen)?"min(680px, 100%)":"min(380px, 100%)",
          height:["dashboard","route-map","trip-planner","find-charger","signup","add-vehicle"].includes(screen)?"min(860px, calc(100dvh - 16px - var(--voltline-host-footer, 0px)))":"min(760px, calc(100dvh - 16px - var(--voltline-host-footer, 0px)))",
          borderRadius:["dashboard","route-map","trip-planner","find-charger","signup","add-vehicle"].includes(screen)?22:32,
          background:"#07080F",
          border:"1.5px solid rgba(255,255,255,0.1)",
          boxShadow:"0 0 0 8px rgba(0,0,0,0.4),0 60px 120px rgba(0,0,0,0.8),0 0 60px rgba(0,224,154,0.05)",
        }}
      >
        <header className="shrink-0 flex items-center justify-between gap-3 px-5 py-3 border-b border-white/10 bg-[#0B1220]">
          <div className="flex items-center gap-2"><div className="rounded-xl bg-[#00E09A] p-2"><Zap size={17} color="#020F08" fill="#020F08"/></div><span className="font-bold tracking-widest text-white" style={{fontFamily:"'Chakra Petch',sans-serif"}}>VOLTLINE</span></div>
          <div className="flex gap-2 items-center">{screen==="dashboard"&&!account.user&&<button onClick={()=>go("signup")} className="text-[10px] text-slate-300 underline">Preview signup</button>}{account.user&&!account.recovering&&<button onClick={()=>{void account.signOut()}} className="text-[10px] text-slate-300 underline">Sign out</button>}<span className="text-[10px] text-emerald-300 rounded-full border border-emerald-400/20 px-2 py-1">{account.user?"CLOUD ACCOUNT":"DEMO MODE"}</span></div>
        </header>
        {!["dashboard","trip-planner","route-map","find-charger","signup","cloud-account"].includes(screen)&&<ProgressDots current={screen}/>}
        <div className="flex-1 min-h-0 flex flex-col overflow-auto">
          {account.recovering&&!account.authChecking?<PasswordRecovery verified={Boolean(account.user)} onCancel={async()=>{await account.finishRecovery();setAccountMode("login");go("cloud-account")}} onDone={async()=>{await account.finishRecovery();setAccountMode("login");setAccountNotice("Password updated. Sign in with your new password.");go("cloud-account")}}/>:account.authChecking?<div role="status" className="p-5 text-emerald-300">Checking your account session…</div>:account.user&&!account.ready?<div className="p-5 text-slate-200 flex flex-col gap-3"><h1 className="text-xl text-emerald-300 font-bold">{account.phase==="load-error"?"Couldn't load your private library":"Loading your private library…"}</h1>{account.message&&<p role="alert" className="text-sm text-red-300">{account.message}</p>}{account.phase==="load-error"&&<button onClick={account.reload} className="rounded-xl border border-emerald-400/30 p-2">Retry cloud data</button>}</div>:<>
          {account.user&&<div className="px-4 py-1.5 text-[11px] text-slate-300 bg-[#101d2c] flex flex-wrap gap-2 items-center"><span>{account.phase==="synced"?"Cloud library saved":account.phase==="saving"?"Saving cloud library…":"Cloud sync needs attention"}</span>{account.message&&<span role="alert" className="text-amber-300">{account.message}</span>}{account.phase==="save-error"&&<button onClick={account.reload} className="text-emerald-300 underline">Reload cloud (discard unsaved changes)</button>}</div>}
          {!account.user&&account.message&&<p role="alert" className="px-4 py-2 text-amber-300 text-xs">{account.message}</p>}{renderScreen()}</>}
        </div>
        {!account.recovering&&(!account.user||account.ready)&&["dashboard","find-charger","demo-charger","filter-chargers","charger-details","done","trip-planner","route-map"].includes(screen)&&
          <nav aria-label="Explore Voltline" className="shrink-0 flex items-center justify-around border-t border-white/10 bg-[#0B1220] px-1 py-2.5">
            {([{id:"dashboard",label:"Dashboard",icon:Home},{id:"find-charger",label:"Find chargers",icon:Zap},{id:"trip-planner",label:"Trip Planner",icon:Navigation2},{id:"route-map",label:"Road map",icon:MapPin}] as const).map(({id,label,icon:Icon})=><button key={id} onClick={()=>go(id)} aria-current={screen===id?"page":undefined} className={"flex flex-col sm:flex-row gap-1 items-center px-1 text-[10px] sm:text-xs "+(screen===id?"text-emerald-300":"text-slate-400")}><Icon size={17}/>{label}</button>)}
          </nav>}
      </div>
    </div>
  );
}
