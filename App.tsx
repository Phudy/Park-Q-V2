
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useNavigate, useParams } from 'react-router-dom';
import DynamicIsland from './components/DynamicIsland';
import VehicleCard from './components/VehicleCard';
import { analyzeParkingPhoto } from './services/geminiService';
import { UserProfile, Vehicle, ParkingStatus } from './types';

const INITIAL_VEHICLES: Vehicle[] = [
  { id: 'v1', ownerId: 'u1', name: 'Black Panther', plate: 'กข 1234 กทม.', prbDate: '2025-10-20', insDate: '2025-11-15', photoUrl: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&q=80&w=400' },
];

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [parkingStatus, setParkingStatus] = useState<ParkingStatus>({ active: false });

  useEffect(() => {
    const savedUser = localStorage.getItem('parkq_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    
    const savedParking = localStorage.getItem('parkq_parking');
    if (savedParking) setParkingStatus(JSON.parse(savedParking));

    const savedVehicles = localStorage.getItem('parkq_vehicles');
    if (savedVehicles) setVehicles(JSON.parse(savedVehicles));
  }, []);

  const login = () => {
    const mockUser = { uid: 'u1', email: 'test@parkq.com', displayName: 'John Doe' };
    setUser(mockUser);
    localStorage.setItem('parkq_user', JSON.stringify(mockUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('parkq_user');
  };

  const updateVehicles = (newVehicles: Vehicle[]) => {
    setVehicles(newVehicles);
    localStorage.setItem('parkq_vehicles', JSON.stringify(newVehicles));
  };

  return (
    <Router>
      <div className="min-h-screen">
        {user && <DynamicIsland status={parkingStatus} />}
        
        <Routes>
          <Route path="/" element={user ? <Dashboard vehicles={vehicles} status={parkingStatus} logout={logout} /> : <Navigate to="/login" />} />
          <Route path="/login" element={<LoginPage onLogin={login} />} />
          <Route path="/snap" element={user ? <SnapAndPark onSave={(s) => {
            setParkingStatus(s);
            localStorage.setItem('parkq_parking', JSON.stringify(s));
          }} /> : <Navigate to="/login" />} />
          <Route path="/scan/:ownerId/:carId" element={<GuestView />} />
          <Route path="/vehicles" element={user ? <VehicleList vehicles={vehicles} onUpdate={updateVehicles} /> : <Navigate to="/login" />} />
        </Routes>

        {user && <BottomNav />}
      </div>
    </Router>
  );
};

const LoginPage: React.FC<{ onLogin: () => void }> = ({ onLogin }) => (
  <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-[#F8F9FA]">
    <div className="w-24 h-24 bg-[#0A0A0A] rounded-[32px] flex items-center justify-center mb-8 shadow-xl rotate-12">
      <span className="text-4xl font-bold parkq-yellow italic">Q</span>
    </div>
    <h1 className="text-4xl font-extrabold mb-2 tracking-tight">Park-Q</h1>
    <p className="text-gray-500 mb-12 text-center max-w-[200px] leading-tight font-medium">Intelligent Digital ID for Your Car</p>
    
    <button 
      onClick={onLogin}
      className="w-full bg-[#0A0A0A] text-white py-5 rounded-[24px] font-bold shadow-2xl flex items-center justify-center space-x-3 active:scale-95 transition-all"
    >
      <svg className="w-5 h-5 text-parkq-yellow" fill="currentColor" viewBox="0 0 24 24"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.92 3.32-2.12 4.4-1.36 1.36-3.52 2.52-7.72 2.52-6.52 0-11.72-5.12-11.72-11.52S3.96 1.92 10.48 1.92c3.48 0 5.92 1.36 7.84 3.12l2.32-2.32C18.12 1.12 14.88 0 10.48 0 4.68 0 0 4.68 0 10.48s4.68 10.48 10.48 10.48c3.12 0 5.52-.96 7.4-2.84 1.84-1.84 2.48-4.48 2.48-6.68 0-.68-.04-1.32-.16-1.92h-7.72z"/></svg>
      <span>Sign in with Google</span>
    </button>
    
    <p className="mt-8 text-[10px] text-gray-400 uppercase tracking-widest font-bold">Secure Authentication</p>
  </div>
);

const Dashboard: React.FC<{ vehicles: Vehicle[], status: ParkingStatus, logout: () => void }> = ({ vehicles, status, logout }) => {
  const navigate = useNavigate();

  return (
    <div className="p-6 pt-24 min-h-screen bg-gray-50">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-4xl font-extrabold tracking-tight">Garage</h2>
          <p className="text-gray-400 font-medium">Your protected assets</p>
        </div>
        <button onClick={logout} className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center text-gray-400 border border-gray-100 active:scale-90 transition-all">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
        </button>
      </div>

      <div className="space-y-4 mb-8">
        {vehicles.map(v => (
          <VehicleCard key={v.id} vehicle={v} onSelect={(id) => navigate('/vehicles')} />
        ))}
      </div>

      <button 
        onClick={() => navigate('/snap')}
        className="w-full bg-white rounded-[32px] p-8 flex items-center justify-between shadow-xl shadow-gray-200 border border-gray-100 group active:scale-95 transition-all overflow-hidden relative"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-parkq-yellow opacity-5 rounded-full blur-3xl -mr-10 -mt-10"></div>
        <div className="flex items-center space-x-6 relative z-10">
            <div className="w-16 h-16 bg-[#0A0A0A] rounded-2xl flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
                <svg className="w-8 h-8 text-parkq-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            </div>
            <div className="text-left">
                <p className="font-extrabold text-2xl tracking-tight">Snap & Park</p>
                <p className="text-sm text-gray-500 font-medium">Record parking with AI</p>
            </div>
        </div>
        <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center relative z-10">
          <svg className="w-5 h-5 text-gray-400 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
        </div>
      </button>

      <div className="mt-12">
        <h3 className="text-xl font-bold mb-6 tracking-tight">Activity Status</h3>
        <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-2">Total Sessions</p>
                <p className="text-3xl font-black">128</p>
            </div>
            <div className="bg-white p-6 rounded-[32px] shadow-sm border border-gray-100">
                <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-2">Park-Q Points</p>
                <div className="flex items-center space-x-2">
                   <p className="text-3xl font-black text-[#FFD600]">450</p>
                   <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const VehicleList: React.FC<{ vehicles: Vehicle[], onUpdate: (v: Vehicle[]) => void }> = ({ vehicles, onUpdate }) => {
  const handlePhotoUpload = (vehicleId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        const photoUrl = reader.result as string;
        const newVehicles = vehicles.map(v => v.id === vehicleId ? { ...v, photoUrl } : v);
        onUpdate(newVehicles);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-6 pt-24 min-h-screen bg-gray-50 pb-32">
      <h2 className="text-4xl font-extrabold tracking-tight mb-8">My Fleet</h2>
      {vehicles.map(v => (
        <div key={v.id} className="bg-white rounded-[40px] p-8 mb-8 shadow-xl shadow-gray-200 border border-gray-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gray-50 rounded-full -mr-20 -mt-20 group-hover:scale-110 transition-transform duration-500"></div>
            
            <div className="flex justify-between items-start mb-8 relative z-10">
                <div>
                    <h3 className="text-3xl font-black mb-2">{v.name}</h3>
                    <div className="flex items-center space-x-2">
                       <span className="text-sm font-mono bg-black text-white px-4 py-1.5 rounded-full uppercase tracking-widest">{v.plate}</span>
                    </div>
                </div>
                <div className="relative">
                    <div className="w-24 h-24 rounded-3xl overflow-hidden bg-gray-100 border-4 border-white shadow-2xl">
                        {v.photoUrl ? (
                            <img src={v.photoUrl} alt={v.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                            </div>
                        )}
                    </div>
                    <label className="absolute -bottom-3 -right-3 w-10 h-10 bg-parkq-yellow rounded-2xl flex items-center justify-center shadow-lg cursor-pointer hover:rotate-12 transition-all active:scale-90 border-4 border-white">
                        <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(v.id, e)} />
                    </label>
                </div>
            </div>
            
            <div className="flex flex-col items-center py-10 bg-gray-50 rounded-[40px] mb-8 border border-gray-100 relative z-10">
                <p className="text-[10px] font-black text-gray-400 uppercase mb-6 tracking-[0.3em]">Vehicle Digital Passport</p>
                <div className="bg-white p-6 rounded-[32px] shadow-sm">
                   <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https://park-q.app/%23/scan/u1/${v.id}`} alt="Car QR" className="w-32 h-32" />
                </div>
            </div>

            <button className="w-full bg-[#0A0A0A] text-white py-6 rounded-[32px] font-extrabold flex items-center justify-center space-x-3 shadow-2xl active:scale-[0.98] transition-all relative z-10">
                <svg className="w-6 h-6 text-parkq-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                <span>Print Sticker QR</span>
            </button>
        </div>
      ))}
    </div>
  );
};

const SnapAndPark: React.FC<{ onSave: (s: ParkingStatus) => void }> = ({ onSave }) => {
  const navigate = useNavigate();
  const [photo, setPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Partial<ParkingStatus>>({});

  const handleCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      setPhoto(reader.result as string);
      setLoading(true);
      
      const result = await analyzeParkingPhoto(base64);
      if (result) {
        setData(prev => ({ ...prev, floor: result.floor, pillar: result.pillar }));
      }
      
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setData(prev => ({ 
            ...prev, 
            lat: pos.coords.latitude, 
            lng: pos.coords.longitude, 
            location: "Smart Location Tagged" 
          }));
          setLoading(false);
        },
        (err) => {
          console.error("Geo error:", err);
          setLoading(false);
        }
      );
    };
    reader.readAsDataURL(file);
  };

  const handleFinish = () => {
    onSave({
      active: true,
      createdAt: Date.now(),
      floor: data.floor,
      pillar: data.pillar,
      location: data.location,
      imageUrl: photo || undefined,
      lat: data.lat,
      lng: data.lng
    });
    navigate('/');
  };

  return (
    <div className="p-6 pt-24 min-h-screen bg-gray-50 pb-12">
      <h2 className="text-4xl font-extrabold tracking-tight mb-2">Snap & Park</h2>
      <p className="text-gray-400 font-medium mb-10">Let AI record the spot for you.</p>

      {!photo ? (
        <div className="relative w-full aspect-[4/5] bg-white rounded-[48px] flex flex-col items-center justify-center border-2 border-dashed border-gray-200 hover:border-parkq-yellow transition-all group shadow-xl shadow-gray-200">
           <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
           </div>
           <input type="file" accept="image/*" capture="environment" onChange={handleCapture} className="absolute inset-0 opacity-0 cursor-pointer" />
           <p className="font-extrabold text-gray-400 uppercase tracking-[0.2em] text-sm">Tap to Open Camera</p>
        </div>
      ) : (
        <div className="space-y-6 animate-in slide-in-from-bottom duration-500">
            <div className="relative rounded-[48px] overflow-hidden aspect-[1/1] shadow-2xl border-4 border-white">
                <img src={photo} alt="Parking Spot" className="w-full h-full object-cover" />
                {loading && (
                    <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-white font-bold backdrop-blur-xl">
                        <div className="w-16 h-16 border-4 border-parkq-yellow border-t-transparent rounded-full animate-spin mb-6 shadow-[0_0_20px_rgba(255,214,0,0.5)]"></div>
                        <span className="text-xl tracking-tight">AI Analyzing Spot...</span>
                        <p className="text-xs text-gray-500 mt-2 uppercase tracking-widest">Identifying floor & pillar</p>
                    </div>
                )}
            </div>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm">
                    <label className="text-[10px] text-gray-400 font-black uppercase block mb-2 tracking-widest">Floor Level</label>
                    <input 
                      className="w-full text-2xl font-black outline-none bg-transparent placeholder:text-gray-200" 
                      value={data.floor || ''} 
                      onChange={e => setData({...data, floor: e.target.value})} 
                      placeholder="e.g. B1"
                    />
                </div>
                <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm">
                    <label className="text-[10px] text-gray-400 font-black uppercase block mb-2 tracking-widest">Pillar/Zone</label>
                    <input 
                      className="w-full text-2xl font-black outline-none bg-transparent placeholder:text-gray-200" 
                      value={data.pillar || ''} 
                      onChange={e => setData({...data, pillar: e.target.value})} 
                      placeholder="e.g. A12"
                    />
                </div>
            </div>

            <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm">
                <label className="text-[10px] text-gray-400 font-black uppercase block mb-2 tracking-widest">GPS Location</label>
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-parkq-yellow rounded-xl flex items-center justify-center">
                       <svg className="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>
                    </div>
                    <p className="font-bold text-lg text-gray-800">{data.location || 'Detecting...'}</p>
                </div>
            </div>

            <button 
              onClick={handleFinish}
              disabled={loading}
              className="w-full bg-[#0A0A0A] text-white py-6 rounded-[32px] font-black shadow-2xl flex items-center justify-center space-x-3 active:scale-95 transition-transform disabled:opacity-50"
            >
                <svg className="w-6 h-6 text-parkq-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                <span className="text-lg">Save & Active Tracking</span>
            </button>
        </div>
      )}
    </div>
  );
};

type GuestState = 'IDLE' | 'CALL_INPUT' | 'CALL_CONNECTING' | 'CALLING' | 'NOTIFY_SELECT' | 'NOTIFY_PHOTO' | 'SUCCESS';

const GuestView: React.FC = () => {
    const { carId } = useParams();
    const [state, setState] = useState<GuestState>('IDLE');
    const [callTime, setCallTime] = useState(0);
    const [guestPhone, setGuestPhone] = useState('');
    const [notifyCategory, setNotifyCategory] = useState('');
    const [proofPhoto, setProofPhoto] = useState<string | null>(null);

    useEffect(() => {
        let timer: any;
        if (state === 'CALLING') {
            timer = setInterval(() => setCallTime(prev => prev + 1), 1000);
        } else if (state === 'CALL_CONNECTING') {
            timer = setTimeout(() => setState('CALLING'), 2500);
        } else {
            setCallTime(0);
        }
        return () => {
            if (timer) {
                state === 'CALLING' ? clearInterval(timer) : clearTimeout(timer);
            }
        };
    }, [state]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleNotifyPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                setProofPhoto(reader.result as string);
                setState('SUCCESS');
            };
            reader.readAsDataURL(file);
        }
    };

    // Sub-renderers
    const renderCallInput = () => (
        <div className="flex flex-col animate-in slide-in-from-bottom duration-300 px-4">
            <h2 className="text-3xl font-black mb-4 tracking-tight">Privacy Call</h2>
            <p className="text-gray-400 mb-8 text-sm font-medium leading-relaxed">Identity verification required. We use call masking to protect both parties' real phone numbers.</p>
            <div className="bg-white/5 rounded-3xl p-6 mb-8 border border-white/10 focus-within:border-parkq-yellow transition-all shadow-inner">
                <label className="text-[10px] font-black text-gray-500 uppercase block mb-2 tracking-[0.2em]">Your Phone Number</label>
                <input 
                  type="tel" 
                  value={guestPhone} 
                  onChange={e => setGuestPhone(e.target.value)}
                  placeholder="08X-XXX-XXXX"
                  className="bg-transparent w-full text-2xl font-black outline-none text-white tracking-[0.1em]"
                />
            </div>
            <div className="flex space-x-4">
                <button onClick={() => setState('IDLE')} className="flex-1 py-5 glass-dark rounded-[24px] font-bold border border-white/10">Cancel</button>
                <button 
                  disabled={!guestPhone}
                  onClick={() => setState('CALL_CONNECTING')} 
                  className="flex-[2] py-5 bg-parkq-yellow text-black rounded-[24px] font-black shadow-[0_15px_30px_rgba(255,214,0,0.2)] active:scale-95 disabled:opacity-50 transition-all"
                >
                    Connect Securely
                </button>
            </div>
        </div>
    );

    const renderCallConnecting = () => (
        <div className="flex flex-col items-center justify-center space-y-10 py-24 animate-in fade-in duration-700">
            <div className="relative">
                <div className="w-40 h-40 border-8 border-parkq-yellow/10 rounded-full"></div>
                <div className="absolute inset-0 w-40 h-40 border-8 border-parkq-yellow border-t-transparent rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-16 h-16 text-parkq-yellow animate-pulse" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>
                </div>
            </div>
            <div className="text-center space-y-3">
                <h3 className="text-3xl font-black tracking-tight">Initializing Secure Bridge</h3>
                <p className="text-gray-500 font-mono text-xs uppercase tracking-[0.3em]">AES-256 SESSION ID: {Math.random().toString(36).substring(7).toUpperCase()}</p>
            </div>
        </div>
    );

    const renderCalling = () => {
        const radius = 64;
        const circumference = 2 * Math.PI * radius;
        return (
            <div className="fixed inset-0 bg-[#0A0A0A] z-[100] flex flex-col items-center justify-between py-28 px-10 text-white animate-in slide-in-from-bottom duration-500">
                <div className="text-center flex flex-col items-center w-full">
                    {/* Refined Prominent Circular Indicator */}
                    <div className="relative mb-14 flex items-center justify-center">
                        <svg className="w-56 h-56 transform -rotate-90">
                            <circle
                                cx="112"
                                cy="112"
                                r={radius + 15}
                                fill="transparent"
                                stroke="rgba(255,255,255,0.03)"
                                strokeWidth="12"
                            />
                            <circle
                                cx="112"
                                cy="112"
                                r={radius + 15}
                                fill="transparent"
                                stroke="#FFD600"
                                strokeWidth="12"
                                strokeDasharray={circumference + 120}
                                strokeDashoffset={(circumference + 120) * (1 - (callTime % 60 / 60))}
                                strokeLinecap="round"
                                className="transition-all duration-1000 ease-linear opacity-80 shadow-[0_0_20px_rgba(255,214,0,0.4)]"
                            />
                        </svg>
                        
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-36 h-36 bg-white/5 rounded-full flex items-center justify-center border-4 border-parkq-yellow/20 relative overflow-hidden">
                                <div className="absolute inset-0 bg-parkq-yellow/10 animate-pulse"></div>
                                <svg className="w-20 h-20 text-parkq-yellow relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <h2 className="text-4xl font-black tracking-tight">Secure Line</h2>
                        <p className="text-parkq-yellow font-mono text-xs tracking-[0.4em] uppercase font-bold">Encrypted Session Active</p>
                    </div>
                    
                    <div className="mt-12 flex flex-col items-center">
                        <span className="text-7xl font-light tracking-tighter font-mono bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-600">
                            {callTime > 0 ? formatTime(callTime) : '00:00'}
                        </span>
                        <div className="mt-4 flex justify-center space-x-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-parkq-yellow animate-bounce [animation-delay:-0.3s]"></div>
                            <div className="w-1.5 h-1.5 rounded-full bg-parkq-yellow animate-bounce [animation-delay:-0.15s]"></div>
                            <div className="w-1.5 h-1.5 rounded-full bg-parkq-yellow animate-bounce"></div>
                        </div>
                    </div>
                </div>
                
                <div className="grid grid-cols-3 gap-10 w-full max-w-sm mb-12">
                    {[
                      { label: 'Mute', icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z' },
                      { label: 'Speaker', icon: 'M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z' },
                      { label: 'Keypad', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' }
                    ].map((btn, i) => (
                        <div key={i} className="flex flex-col items-center space-y-3">
                            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center active:bg-white/20 border border-white/10 transition-colors cursor-pointer group shadow-inner">
                                <svg className="w-8 h-8 text-white group-active:text-parkq-yellow transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d={btn.icon} /></svg>
                            </div>
                            <span className="text-[10px] uppercase font-black text-gray-500 tracking-[0.2em]">{btn.label}</span>
                        </div>
                    ))}
                </div>
                
                <button 
                    onClick={() => setState('SUCCESS')}
                    className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center shadow-[0_15px_60px_rgba(220,38,38,0.4)] active:scale-90 transition-all hover:scale-105"
                >
                    <svg className="w-12 h-12 rotate-[135deg] text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 005.516 5.516l.773-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.014 18 2 12.986 2 5V3z" /></svg>
                </button>
            </div>
        );
    };

    const renderNotifySelect = () => (
        <div className="animate-in slide-in-from-bottom duration-300 px-4">
            <h2 className="text-3xl font-black mb-3 tracking-tight">Samaritan Alert</h2>
            <p className="text-gray-400 mb-10 text-sm font-medium leading-relaxed">Select the situation to notify the owner. This helps maintain neighborhood safety and order.</p>
            <div className="grid grid-cols-1 gap-4 mb-10">
                {[
                    { id: 'lights', label: 'Lights Left On', icon: 'M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
                    { id: 'window', label: 'Window Open', icon: 'M4 5a1 1 0 011-1h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5z' },
                    { id: 'tire', label: 'Low Tire Pressure', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
                    { id: 'other', label: 'Miscellaneous Issue', icon: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' }
                ].map(item => (
                    <button 
                        key={item.id}
                        onClick={() => { setNotifyCategory(item.id); setState('NOTIFY_PHOTO'); }}
                        className="w-full p-6 bg-white/5 rounded-[32px] flex items-center space-x-6 hover:bg-white/10 transition-all border border-white/5 active:scale-[0.98] group shadow-inner"
                    >
                        <div className="w-16 h-16 bg-parkq-yellow/10 rounded-2xl flex items-center justify-center group-hover:bg-parkq-yellow group-hover:text-black transition-all">
                            <svg className="w-8 h-8 text-parkq-yellow group-hover:text-black transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d={item.icon} /></svg>
                        </div>
                        <span className="font-extrabold text-xl">{item.label}</span>
                    </button>
                ))}
            </div>
            <button onClick={() => setState('IDLE')} className="w-full py-5 text-gray-500 font-black uppercase tracking-[0.3em] text-[10px]">Back to Profile</button>
        </div>
    );

    const renderNotifyPhoto = () => (
        <div className="animate-in slide-in-from-right duration-300 px-4">
            <h2 className="text-3xl font-black mb-3 tracking-tight">Capture Evidence</h2>
            <p className="text-gray-400 mb-10 text-sm font-medium leading-relaxed">A photo helps the owner verify the issue quickly. All data is sent over encrypted channels.</p>
            <div className="relative w-full aspect-[4/5] bg-white/5 rounded-[48px] flex flex-col items-center justify-center border-4 border-dashed border-white/10 hover:border-parkq-yellow transition-all group shadow-2xl">
                <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                   <svg className="w-12 h-12 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                </div>
                <input type="file" accept="image/*" capture="environment" onChange={handleNotifyPhoto} className="absolute inset-0 opacity-0 cursor-pointer" />
                <p className="font-black text-white/40 uppercase tracking-[0.2em] text-[10px]">Open Secure Camera</p>
            </div>
            <button onClick={() => setState('NOTIFY_SELECT')} className="w-full py-5 mt-8 text-gray-600 font-black uppercase tracking-[0.3em] text-[10px]">Back to Categories</button>
        </div>
    );

    const renderSuccess = () => (
        <div className="text-center p-12 glass-dark rounded-[56px] border border-green-500/20 animate-in zoom-in duration-500 shadow-[0_30px_80px_rgba(0,0,0,0.8)] mx-4">
            <div className="w-28 h-28 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-10 shadow-[0_0_50px_rgba(34,197,94,0.3)] relative">
                 <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-20"></div>
                 <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
            </div>
            <h3 className="text-4xl font-black mb-6 tracking-tight">Signal Transmitted</h3>
            <p className="text-gray-400 leading-relaxed mb-12 text-lg font-medium px-2">The owner has received your secure alert. Mission accomplished, Good Samaritan. We appreciate your vigilance.</p>
            <button 
              onClick={() => {
                  setState('IDLE');
                  setProofPhoto(null);
                  setGuestPhone('');
              }} 
              className="w-full py-6 bg-white text-black rounded-[28px] font-black text-xl hover:bg-gray-100 transition-all shadow-2xl active:scale-95"
            >
                End Session
            </button>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#0A0A0A] p-6 flex flex-col justify-center text-white overflow-hidden selection:bg-parkq-yellow selection:text-black">
            {state === 'IDLE' && (
                <div className="animate-in fade-in slide-in-from-bottom duration-500 max-w-sm mx-auto w-full">
                    <div className="text-center mb-16">
                        <div className="w-28 h-28 bg-parkq-yellow rounded-[40px] flex items-center justify-center mx-auto mb-10 shadow-[0_0_60px_rgba(255,214,0,0.2)] rotate-6 transition-transform hover:rotate-12">
                            <svg className="w-14 h-14 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /></svg>
                        </div>
                        <h2 className="text-5xl font-black mb-4 tracking-tighter">Park-Q ID</h2>
                        <div className="inline-block px-10 py-3 bg-white/5 rounded-full border border-white/10 shadow-inner">
                            <p className="text-parkq-yellow font-mono text-3xl tracking-[0.2em] font-black uppercase leading-none">กข 1234</p>
                            <p className="text-[10px] text-gray-500 font-black mt-1 uppercase tracking-[0.4em]">Krung Thep Maha Nakhon</p>
                        </div>
                        <p className="mt-8 text-gray-500 text-xs font-black uppercase tracking-[0.4em]">Ownership Validated • Secure P2P</p>
                    </div>

                    <div className="space-y-5">
                        <button 
                          onClick={() => setState('CALL_INPUT')}
                          className="w-full py-7 bg-parkq-yellow text-black font-black rounded-[32px] flex items-center justify-center space-x-4 shadow-[0_20px_40px_rgba(255,214,0,0.2)] active:scale-95 transition-all text-xl"
                        >
                            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 005.516 5.516l.773-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.014 18 2 12.986 2 5V3z" /></svg>
                            <span>Privacy Call</span>
                        </button>
                        
                        <div className="flex items-center space-x-6 my-14 opacity-20">
                            <div className="flex-1 h-px bg-white"></div>
                            <span className="text-[10px] font-black uppercase tracking-[0.8em] flex-shrink-0">Option 2</span>
                            <div className="flex-1 h-px bg-white"></div>
                        </div>
                        
                        <button 
                          onClick={() => setState('NOTIFY_SELECT')}
                          className="w-full py-6 glass-dark text-white font-extrabold rounded-[32px] flex items-center justify-center space-x-3 border border-white/10 active:scale-95 transition-all shadow-xl"
                        >
                            <svg className="w-6 h-6 text-parkq-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                            <span>Good Samaritan Alert</span>
                        </button>
                        
                        <p className="pt-6 text-center text-[10px] text-gray-600 font-black uppercase tracking-[0.2em] px-10 leading-relaxed opacity-50">
                            Encrypted Peer-to-Peer Relay Infrastructure
                        </p>
                    </div>

                    <div className="fixed bottom-12 left-0 right-0 text-center px-10">
                        <div className="h-px w-full bg-white/5 mb-6"></div>
                        <p className="text-[10px] text-gray-800 uppercase tracking-[0.6em] font-black">
                            PARK-Q SECURE MESH v3.1
                        </p>
                    </div>
                </div>
            )}

            <div className="max-w-md mx-auto w-full">
                {state === 'CALL_INPUT' && renderCallInput()}
                {state === 'CALL_CONNECTING' && renderCallConnecting()}
                {state === 'CALLING' && renderCalling()}
                {state === 'NOTIFY_SELECT' && renderNotifySelect()}
                {state === 'NOTIFY_PHOTO' && renderNotifyPhoto()}
                {state === 'SUCCESS' && renderSuccess()}
            </div>
        </div>
    );
};

const BottomNav: React.FC = () => (
  <nav className="fixed bottom-0 left-0 right-0 glass h-24 flex items-center justify-around px-8 border-t border-gray-100 z-40 rounded-t-[40px] shadow-2xl pb-safe">
    <Link to="/" className="flex flex-col items-center p-2 text-gray-400 hover:text-black transition-all group">
      <div className="w-10 h-10 flex items-center justify-center rounded-2xl group-hover:bg-gray-50 transition-colors">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
      </div>
      <span className="text-[10px] font-black mt-1 uppercase tracking-widest">Home</span>
    </Link>
    <Link to="/snap" className="flex flex-col items-center -mt-16 group">
      <div className="w-20 h-20 bg-[#0A0A0A] rounded-[32px] flex items-center justify-center shadow-2xl border-4 border-white active:scale-90 transition-all group-hover:scale-110 group-hover:rotate-6">
        <svg className="w-10 h-10 text-parkq-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
      </div>
      <span className="text-[10px] font-black mt-3 uppercase tracking-[0.3em] text-[#0A0A0A] bg-parkq-yellow px-4 py-1 rounded-full shadow-sm">PARK</span>
    </Link>
    <Link to="/vehicles" className="flex flex-col items-center p-2 text-gray-400 hover:text-black transition-all group">
      <div className="w-10 h-10 flex items-center justify-center rounded-2xl group-hover:bg-gray-50 transition-colors">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
      </div>
      <span className="text-[10px] font-black mt-1 uppercase tracking-widest">Fleet</span>
    </Link>
  </nav>
);

export default App;
