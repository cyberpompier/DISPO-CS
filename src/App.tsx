import { useState } from 'react';
import { Flame, CalendarDays, Bell, User, AlertTriangle, ChevronLeft, ChevronRight, Shield, Plus, Trash2, Sun, Moon } from 'lucide-react';
import { MOCK_CASERNES, MOCK_COLLEAGUES, ALL_SPECIALTIES, GRADES_SP, getRoleFromGrade } from './mockData';
import './index.css';

const colleagues = MOCK_COLLEAGUES;

export default function App() {
  const [activeTab, setActiveTab] = useState('statut');
  const [selectedShift, setSelectedShift] = useState<'Jour' | 'Nuit'>('Jour'); // New state for alerts
  const [profile, setProfile] = useState({
    prenom: 'Sébastien',
    nom: 'D.',
    grade: "Chef d'Agrès",
    affectation: 'CIS Principal',
    sdis: 'SDIS 13',
    email: 'sebastien.d@pompiers.fr',
    photo: 'https://i.pravatar.cc/150?u=moi'
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [specialties, setSpecialties] = useState<string[]>(['Incendie', 'Secours Routier']);
  const [isEditingSpecs, setIsEditingSpecs] = useState(false);

  // Admin States
  const [globalSpecialties, setGlobalSpecialties] = useState<string[]>(ALL_SPECIALTIES);
  const [casernes, setCasernes] = useState(MOCK_CASERNES);
  const [selectedAdminCaserneNom, setSelectedAdminCaserneNom] = useState(MOCK_CASERNES[0].nom);
  const [alertesList, setAlertesList] = useState([
    { id: 1, type: 'warning', titre: 'Effectif insuffisant ce soir :', desc: 'Manque 2 Équipiers !' },
    { id: 2, type: 'critical', titre: 'Alerte : Risque de sous-effectif', desc: 'Pour la prochaine garde de nuit.' }
  ]);

  const [newSpec, setNewSpec] = useState('');
  const [newCaserne, setNewCaserne] = useState('');
  const [newAlertTitle, setNewAlertTitle] = useState('');
  const [newAlertDesc, setNewAlertDesc] = useState('');

  const toggleSpecialty = (spec: string) => {
    setSpecialties(prev => prev.includes(spec) ? prev.filter(s => s !== spec) : [...prev, spec]);
  };


  // Real Date Logic
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const currentDay = today.getDate();
  const startDay = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7; // 0=Monday
  const numDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  const monthName = today.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const capitalizedMonthName = monthName.charAt(0).toUpperCase() + monthName.slice(1);

  const getPseudoRandomDispo = (id: number, day: number) => {
    // Simulates future planning — replaced by Firebase queries in production
    return ((id * 3 + day * 7) % 10) > 3;
  };

  const getColleagueShift = (colleague: { id: number; shiftType: string }, day: number): string => {
    if (day === currentDay) return colleague.shiftType; 
    const isDispo = getPseudoRandomDispo(colleague.id, day);
    if (!isDispo) return 'Aucun';
    const shifts: ('Jour' | 'Nuit' | '24H')[] = ['Jour', 'Nuit', '24H'];
    return shifts[(colleague.id + day) % 3];
  };

  // States for planning
  const [selectedDate, setSelectedDate] = useState(currentDay);
  const [selectedShift, setSelectedShift] = useState<'jour' | 'nuit'>('jour');
  const [planningData, setPlanningData] = useState(() =>
    Array.from({ length: numDays }, (_, i) => {
      return {
        day: i + 1,
        dispo: false,
        type: 'Aucun'
      };
    })
  );

  const updateDayDispo = (day: number, isAvailable: boolean, type: string = 'Aucun') => {
    setPlanningData(prev => prev.map(d => d.day === day ? { ...d, dispo: isAvailable, type } : d));
    setSelectedDate(day);
  };

  // --- GRADE HIERARCHY (driven by mockData.ts) ---
  const getRoleKey = (grade: string) => getRoleFromGrade(grade);

  const isChef = (grade: string) => ['responsable', 'chefAgres'].includes(getRoleKey(grade));
  const isEquipier = (grade: string) => ['equipier', 'chefEquipe'].includes(getRoleKey(grade));
  const isResponsable = (grade: string) => getRoleKey(grade) === 'responsable';

  // --- SCREENS ---

  const renderStatut = () => {
    const todayData = planningData.find(d => d.day === selectedDate);
    const isDispo = todayData ? todayData.dispo : false;

    return (
      <div className="screen-container">
        <div className="date-header flex-row items-center justify-between" style={{ padding: '0 10px', marginBottom: '24px' }}>
          <button
            className="btn"
            style={{ width: '40px', height: '40px', padding: 0, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', flexShrink: 0 }}
            onClick={() => setSelectedDate(Math.max(1, selectedDate - 1))}
          >
            <ChevronLeft size={20} color="white" />
          </button>

          <div className="flex-col items-center">
            <div className="date-title" style={{ fontSize: '1.2rem', textTransform: 'capitalize' }}>
              {selectedDate === currentDay ? "Aujourd'hui" : new Date(currentYear, currentMonth, selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
            <div className="date-subtitle" style={{ marginTop: '4px' }}>
              <span style={{
                background: isDispo ? 'rgba(74, 222, 128, 0.2)' : 'rgba(230, 57, 70, 0.2)',
                color: isDispo ? 'var(--success-green)' : 'var(--primary-red)',
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '0.8rem',
                fontWeight: 600
              }}>
                {isDispo ? `Créneau ${todayData?.type}` : 'Repos / Absent'}
              </span>
            </div>
          </div>

          <button
            className="btn"
            style={{ width: '40px', height: '40px', padding: 0, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', flexShrink: 0 }}
            onClick={() => setSelectedDate(Math.min(30, selectedDate + 1))}
          >
            <ChevronRight size={20} color="white" />
          </button>
        </div>

        <div
          className={`dispo-toggle-container ${isDispo ? 'disponible' : 'indisponible'}`}
          onClick={() => updateDayDispo(selectedDate, !isDispo)}
        >
          <span className="toggle-text">{isDispo ? 'Disponible' : 'Indisponible'}</span>
          <div className="toggle-switch">
            <div className="toggle-knob"></div>
          </div>
        </div>

        <div className="card">
          <h2>Équipe de garde</h2>
          <div className="flex-col">
            {/* Include current user at top to show local state */}
            {isDispo && (
              <div className="list-item">
                <img src={profile.photo} alt={profile.prenom} className="avatar" />
                <div className="user-info">
                  <div className="user-name">{profile.prenom} {profile.nom} (Vous)</div>
                  <div className="user-role">{profile.grade}</div>
                </div>
                <div className="status-indicator">
                  <span className="text-green">Dispo</span>
                  <div className="status-dot green"></div>
                </div>
              </div>
            )}

            {colleagues.filter(c => {
              const shift = getColleagueShift(c, selectedDate);
              return shift === '24H' || shift === todayData?.type || (todayData?.type === 'Aucun' && shift !== 'Aucun');
            }).map(c => (
              <div key={c.id} className="list-item">
                <img src={c.avatar} alt={c.name} className="avatar" />
                <div className="user-info">
                  <div className="user-name">{c.name}</div>
                  <div className="user-role">{c.role}</div>
                </div>
                <div className="status-indicator">
                  <div className="status-dot green"></div>
                </div>
              </div>
            ))}

            {!isDispo && colleagues.filter(c => getColleagueShift(c, selectedDate) !== 'Aucun').length === 0 && (
              <p style={{ fontSize: '0.9rem', fontStyle: 'italic', textAlign: 'center', margin: '10px 0', color: 'var(--text-muted)' }}>
                Personne n'est de garde.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderPlanning = () => {
    const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const currentDayData = planningData.find(d => d.day === selectedDate);

    return (
      <div className="screen-container">
        <div className="date-header">
          <div className="date-title" style={{ textTransform: 'capitalize' }}>{capitalizedMonthName}</div>
        </div>

        <div className="card">
          <div className="calendar-grid">
            {days.map(d => <div key={d} className="calendar-day-header">{d}</div>)}
            {Array.from({ length: startDay }).map((_, i) => (
              <div key={`empty-${i}`} className="calendar-day empty"></div>
            ))}
            {planningData.map((d) => {
              const isSelected = selectedDate === d.day;
              return (
                <div
                  key={d.day}
                  className={`calendar-day ${isSelected ? 'selected' : ''} ${d.dispo ? 'dispo' : 'indispo'}`}
                  onClick={() => setSelectedDate(d.day)}
                >
                  <span className="day-number">{d.day}</span>

                  {d.dispo && (
                    <div className="shift-icon-center">
                      {d.type === 'Jour' && '☀️'}
                      {d.type === 'Nuit' && '🌙'}
                      {d.type === '24H' && '🚒'}
                    </div>
                  )}

                  {!d.dispo && (
                    <div className="shift-icon-center" style={{ opacity: 0.3, fontSize: '0.9rem' }}>✖️</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="card mt-4">
          <h2 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px', letterSpacing: '1px' }}>DÉFINIR LE STATUT :</h2>

          <div className="flex-row justify-between items-center bg-black/30 p-4 rounded-xl border border-white/5 shadow-inner mb-4">
            <div className="flex-col">
              <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'white', textTransform: 'capitalize' }}>
                {new Date(currentYear, currentMonth, selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
              </span>
            </div>

            <div className={`availability-badge ${currentDayData?.dispo ? 'badge-dispo' : 'badge-indispo'}`}>
              {currentDayData?.dispo ? `Disponible ${currentDayData.type}` : 'Absent'}
            </div>
          </div>

          {/* Quick Action Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '12px' }}>
            <button
              className="btn"
              onClick={() => updateDayDispo(selectedDate, true, 'Jour')}
              style={{
                background: currentDayData?.dispo && currentDayData.type === 'Jour' ? 'var(--success-green-dark)' : 'rgba(255,255,255,0.05)',
                color: 'white', border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              ☀️ Jour
            </button>
            <button
              className="btn"
              onClick={() => updateDayDispo(selectedDate, true, 'Nuit')}
              style={{
                background: currentDayData?.dispo && currentDayData.type === 'Nuit' ? 'var(--success-green-dark)' : 'rgba(255,255,255,0.05)',
                color: 'white', border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              🌙 Nuit
            </button>
            <button
              className="btn"
              onClick={() => updateDayDispo(selectedDate, true, '24H')}
              style={{
                background: currentDayData?.dispo && currentDayData.type === '24H' ? 'var(--success-green-dark)' : 'rgba(255,255,255,0.05)',
                color: 'white', border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              🚒 24H
            </button>
            <button
              className="btn"
              onClick={() => updateDayDispo(selectedDate, false, 'Aucun')}
              style={{
                background: !currentDayData?.dispo ? 'var(--primary-red)' : 'rgba(255,255,255,0.05)',
                color: 'white', border: '1px solid rgba(255,255,255,0.1)'
              }}
            >
              ✖️ Absent
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderAlertes = () => {
    const currentCaserne = casernes.find(c => c.nom === profile.affectation) || casernes[0];
    const { effectifs: baseReq } = currentCaserne;

    // Filter colleagues by shift
    const colleaguesInShift = colleagues.filter(c => {
      const shift = getColleagueShift(c, selectedDate);
      return shift === '24H' || shift === selectedShift;
    });

    let availableResponsables = colleaguesInShift.filter(c => isResponsable(c.grade)).length;
    let availableChefs = colleaguesInShift.filter(c => isChef(c.grade)).length;
    let availableEquipiers = colleaguesInShift.filter(c => isEquipier(c.grade)).length;

    // Local user real-time state for the selected date
    const localUserTodayData = planningData.find(d => d.day === selectedDate);
    const isLocalUserDispo = localUserTodayData ? (localUserTodayData.dispo && (localUserTodayData.type === '24H' || localUserTodayData.type === selectedShift)) : false;

    // COD1/COD2: check from my specialties
    const myHasCOD1 = specialties.includes('COD1');
    const myHasCOD2 = specialties.includes('COD2');
    let availableVL = (myHasCOD1 && isLocalUserDispo ? 1 : 0) + colleaguesInShift.filter(c => c.role.includes('COD1')).length;
    let availablePL = (myHasCOD2 && isLocalUserDispo ? 1 : 0) + colleaguesInShift.filter(c => c.role.includes('COD2')).length;

    if (isLocalUserDispo) {
      const myRole = getRoleFromGrade(profile.grade);
      if (myRole === 'responsable') availableResponsables++;
      else if (myRole === 'chefAgres') availableChefs++;
      else availableEquipiers++;
    }

    const manqueResponsables = Math.max(0, baseReq.responsable - availableResponsables);
    const manqueChefs = Math.max(0, baseReq.chefAgres - availableChefs);
    const manqueEquipiers = Math.max(0, baseReq.equipier - availableEquipiers);
    const manqueVL = Math.max(0, baseReq.conducteurVL - availableVL);
    const manquePL = Math.max(0, baseReq.conducteurPL - availablePL);

    return (
      <div className="screen-container">
        <h2 style={{ borderBottom: '2px solid var(--primary-red)', paddingBottom: '8px', marginBottom: '16px' }}>Alertes Opérationnelles</h2>

        {/* Shift Selector */}
        <div className="flex-row gap-2 mb-4 bg-black/20 p-1 rounded-xl">
          <button 
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-all ${selectedShift === 'Jour' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-500'}`}
            onClick={() => setSelectedShift('Jour')}
          >
            <Sun size={18} /> Jour
          </button>
          <button 
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-bold transition-all ${selectedShift === 'Nuit' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-500'}`}
            onClick={() => setSelectedShift('Nuit')}
          >
            <Moon size={18} /> Nuit
          </button>
        </div>

        {/* Date Selector */}
        <div className="date-header flex-row items-center justify-between" style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '12px', marginBottom: '24px' }}>
          <button
            className="btn"
            style={{ width: '36px', height: '36px', padding: 0, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', flexShrink: 0 }}
            onClick={() => setSelectedDate(Math.max(1, selectedDate - 1))}
          >
            <ChevronLeft size={20} color="white" />
          </button>

          <div className="flex-col items-center" style={{ gap: '8px' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 600, textTransform: 'capitalize' }}>
              {selectedDate === currentDay ? "Aujourd'hui" : new Date(currentYear, currentMonth, selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
            </div>
            <div className="flex-row" style={{ gap: '8px' }}>
              <button
                onClick={() => setSelectedShift('jour')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  padding: '4px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer',
                  fontSize: '0.8rem', fontWeight: 600,
                  background: selectedShift === 'jour' ? 'var(--warning-yellow)' : 'rgba(255,255,255,0.1)',
                  color: selectedShift === 'jour' ? '#000' : 'var(--text-muted)',
                  transition: 'all 0.2s',
                }}
              >
                <Sun size={14} />
                Jour
              </button>
              <button
                onClick={() => setSelectedShift('nuit')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                  padding: '4px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer',
                  fontSize: '0.8rem', fontWeight: 600,
                  background: selectedShift === 'nuit' ? '#4a5aba' : 'rgba(255,255,255,0.1)',
                  color: selectedShift === 'nuit' ? '#fff' : 'var(--text-muted)',
                  transition: 'all 0.2s',
                }}
              >
                <Moon size={14} />
                Nuit
              </button>
            </div>
          </div>

          <button
            className="btn"
            style={{ width: '36px', height: '36px', padding: 0, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', flexShrink: 0 }}
            onClick={() => setSelectedDate(Math.min(numDays, selectedDate + 1))}
          >
            <ChevronRight size={20} color="white" />
          </button>
        </div>

        {/* AUTOMATIC STAFFING ALERTS */}
        <div className="flex-row items-center gap-2" style={{ marginBottom: '12px' }}>
          {selectedShift === 'jour'
            ? <Sun size={18} color="var(--warning-yellow)" />
            : <Moon size={18} color="#7986cb" />}
          <h3 style={{ fontSize: '1rem', margin: 0, color: selectedShift === 'jour' ? 'var(--warning-yellow)' : '#7986cb' }}>
            Besoins — Garde de {selectedShift === 'jour' ? 'Jour' : 'Nuit'}
          </h3>
        </div>
        <div className="card mb-6">
          <div className="flex-row justify-between mb-4 border-b border-white/5 pb-2">
            <span style={{fontWeight: 700, color: 'var(--text-muted)'}}>EFFECTIFS REQUIS ({selectedShift})</span>
          </div>

          {baseReq.responsable > 0 && (
            <div className="flex-row justify-between mb-2">
              <span>Res. de garde <span style={{fontSize:'0.75rem', color:'var(--text-muted)'}}>(Adjudant +)</span></span>
              <span style={{color: manqueResponsables > 0 ? 'var(--primary-red)' : 'var(--success-green)', fontWeight: 'bold'}}>{availableResponsables} / {baseReq.responsable}</span>
            </div>
          )}
          {baseReq.chefAgres > 0 && (
            <div className="flex-row justify-between mb-2">
              <span>Chef d'Agrès <span style={{fontSize:'0.75rem', color:'var(--text-muted)'}}>(CA1 — Sergent +)</span></span>
              <span style={{color: manqueChefs > 0 ? 'var(--primary-red)' : 'var(--success-green)', fontWeight: 'bold'}}>{availableChefs} / {baseReq.chefAgres}</span>
            </div>
          )}
          {baseReq.equipier > 0 && (
            <div className="flex-row justify-between mb-2">
              <span>Équipier</span>
              <span style={{color: manqueEquipiers > 0 ? 'var(--primary-red)' : 'var(--success-green)', fontWeight: 'bold'}}>{availableEquipiers} / {baseReq.equipier}</span>
            </div>
          )}
          {baseReq.conducteurVL > 0 && (
            <div className="flex-row justify-between mb-2">
              <span>Conducteur VL <span style={{fontSize:'0.75rem', color:'var(--text-muted)'}}>(COD1)</span></span>
              <span style={{color: manqueVL > 0 ? 'var(--primary-red)' : 'var(--success-green)', fontWeight: 'bold'}}>{availableVL} / {baseReq.conducteurVL}</span>
            </div>
          )}
          {baseReq.conducteurPL > 0 && (
            <div className="flex-row justify-between mb-2">
              <span>Conducteur PL <span style={{fontSize:'0.75rem', color:'var(--text-muted)'}}>(COD2)</span></span>
              <span style={{color: manquePL > 0 ? 'var(--primary-red)' : 'var(--success-green)', fontWeight: 'bold'}}>{availablePL} / {baseReq.conducteurPL}</span>
            </div>
          )}

          {(manqueResponsables > 0 || manqueChefs > 0 || manqueEquipiers > 0 || manqueVL > 0 || manquePL > 0) ? (
            <div className="alert-box critical" style={{margin: '12px 0 0'}}>
              <div className="flex-row items-center gap-2 mb-2" style={{color: 'var(--primary-red)', fontWeight: 600}}>
                <Bell size={20} />
                <span>Sous-effectif de garde !</span>
              </div>
              <p style={{marginLeft: '28px', color: '#fff', fontSize: '0.9rem'}}>
                {manqueResponsables > 0 && `${manqueResponsables} Responsable(s). `}
                {manqueChefs > 0 && `${manqueChefs} CA (Sergent +). `}
                {manqueEquipiers > 0 && `${manqueEquipiers} Équipier(s). `}
                {manqueVL > 0 && `${manqueVL} Conducteur VL (COD1). `}
                {manquePL > 0 && `${manquePL} Conducteur PL (COD2). `}
              </p>
            </div>
          ) : (
            <div style={{color: 'var(--success-green)', fontWeight: 600, textAlign: 'center', marginTop: '12px'}}>
              ✓ Effectif complet
            </div>
          )}
        </div>

        {/* MANUAL COMMAND ALERTS */}
        <h3 style={{ fontSize: '1rem', marginBottom: '12px', color: 'var(--text-muted)' }}>Communications</h3>
        {alertesList.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center' }}>Aucune communication en cours.</p>
        ) : (
          alertesList.map(a => (
            <div key={a.id} className={`alert-box ${a.type === 'critical' ? 'critical' : ''}`}>
              <div className="flex-row items-center gap-2 mb-2" style={{ color: a.type === 'critical' ? 'var(--primary-red)' : 'var(--warning-yellow)', fontWeight: 600 }}>
                {a.type === 'critical' ? <Bell size={20} /> : <AlertTriangle size={20} />}
                <span>{a.titre}</span>
              </div>
              <p style={{ marginLeft: '28px', color: '#fff' }}>{a.desc}</p>
            </div>
          ))
        )}
      </div>
    );
  };

  const renderEchanges = () => (
    <div className="screen-container">
      <h2 style={{ borderBottom: '2px solid var(--border-color)', paddingBottom: '8px', marginBottom: '24px' }}>Proposer un Échange</h2>

      <div className="card">
        <p className="mb-2">Ma Garde :</p>
        <div className="flex-row justify-between items-center mb-4" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }}>
          <span style={{ fontWeight: 600, color: 'white' }}>Vendredi 24 Avril</span>
          <span style={{ color: 'var(--text-muted)' }}>Nuit</span>
        </div>

        <p className="mb-2 mt-4">Échanger avec :</p>
        <div className="flex-row justify-between items-center mb-6" style={{ backgroundColor: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px' }}>
          <div className="flex-row items-center gap-2">
            <img src="https://i.pravatar.cc/150?u=sophie" alt="Sophie" className="avatar" style={{ width: 32, height: 32 }} />
            <span style={{ color: 'white', fontWeight: 500 }}>Sophie R.</span>
          </div>
          <span style={{ color: 'var(--text-muted)' }}>▼</span>
        </div>

        <button className="btn btn-primary">Envoyer la Demande</button>
      </div>
    </div>
  );

  const renderProfil = () => {
    const historyList = planningData.filter(d => d.dispo).slice(0, 5); // display up to 5 upcoming/past dispo

    return (
      <div className="screen-container">
        <div className="flex-row items-center justify-between mb-4">
          <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text-main)' }}>Mon Profil</h2>
          <button
            onClick={() => setIsEditingProfile(!isEditingProfile)}
            style={{ background: 'none', border: 'none', color: isEditingProfile ? 'var(--success-green)' : 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, textDecoration: 'underline' }}
          >
            {isEditingProfile ? 'Sauvegarder' : 'Modifier'}
          </button>
        </div>

        {isEditingProfile ? (
          <div className="card flex-col gap-3">
            <div className="flex-col gap-1">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Prénom</label>
              <input type="text" className="profile-input" value={profile.prenom} onChange={e => setProfile({ ...profile, prenom: e.target.value })} />
            </div>
            <div className="flex-col gap-1">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Nom</label>
              <input type="text" className="profile-input" value={profile.nom} onChange={e => setProfile({ ...profile, nom: e.target.value })} />
            </div>
            <div className="flex-col gap-1">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Grade</label>
              <select className="profile-input" value={profile.grade} onChange={e => setProfile({ ...profile, grade: e.target.value })}>
                {GRADES_SP.map(g => (
                  <option key={g.label} value={g.label}>{g.label}</option>
                ))}
              </select>
              <span style={{fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px'}}>
                Rôle : {(() => {
                  const roleMap = { responsable: 'Res. de garde', chefAgres: "Chef d'Agrès", chefEquipe: "Chef d'Équipe", equipier: 'Équipier' };
                  return roleMap[getRoleFromGrade(profile.grade)] ?? 'Inconnu';
                })()}
              </span>
            </div>
            <div className="flex-col gap-1">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Affectation</label>
              <select className="profile-input" value={profile.affectation} onChange={e => setProfile({ ...profile, affectation: e.target.value })}>
                {casernes.map(c => <option key={c.nom} value={c.nom}>{c.nom}</option>)}
              </select>
            </div>
            <div className="flex-col gap-1">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>SDIS</label>
              <input type="text" className="profile-input" value={profile.sdis} onChange={e => setProfile({ ...profile, sdis: e.target.value })} />
            </div>
            <div className="flex-col gap-1">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Email</label>
              <input type="email" className="profile-input" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} />
            </div>
            <div className="flex-col gap-1">
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>URL Photo (Avatar)</label>
              <input type="text" className="profile-input" value={profile.photo} onChange={e => setProfile({ ...profile, photo: e.target.value })} />
            </div>
          </div>
        ) : (
          <div className="flex-col items-center mb-6">
            <img src={profile.photo} alt="Profile" style={{ width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', marginBottom: '16px', border: '3px solid var(--border-color)' }} />
            <h2 style={{ marginBottom: '4px' }}>{profile.prenom} {profile.nom}</h2>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600 }}>{profile.grade}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>{profile.affectation} • {profile.sdis}</span>
            <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginTop: '4px' }}>{profile.email}</span>
          </div>
        )}

        <div className="card">
          <div className="flex-row items-center justify-between mb-3">
            <div className="flex-row items-center gap-2">
              <Flame size={18} color="var(--primary-red)" />
              <span style={{ fontWeight: 600, color: 'white' }}>Spécialités :</span>
            </div>
            <button
              onClick={() => setIsEditingSpecs(!isEditingSpecs)}
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.8rem', textDecoration: 'underline' }}
            >
              {isEditingSpecs ? 'Valider' : 'Modifier'}
            </button>
          </div>

          {isEditingSpecs ? (
            <div className="flex-row flex-wrap gap-2 mt-2">
              {globalSpecialties.map((s, i) => {
                const isAcquired = specialties.includes(s);
                return (
                  <button
                    key={i}
                    onClick={() => toggleSpecialty(s)}
                    style={{
                      backgroundColor: isAcquired ? 'rgba(74, 222, 128, 0.2)' : 'rgba(230, 57, 70, 0.2)',
                      color: isAcquired ? 'var(--success-green)' : 'var(--primary-red)',
                      padding: '8px 12px',
                      borderRadius: '16px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      border: `1px solid ${isAcquired ? 'rgba(74, 222, 128, 0.4)' : 'rgba(230, 57, 70, 0.4)'}`,
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex-row flex-wrap gap-2 mt-2">
              {specialties.length === 0 ? <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.85rem' }}>Aucune spécialité</span> : null}
              {specialties.map((s, i) => (
                <span key={i} style={{ backgroundColor: 'rgba(74, 222, 128, 0.2)', color: 'var(--success-green)', padding: '4px 10px', borderRadius: '16px', fontSize: '0.85rem', fontWeight: 600 }}>
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex-row justify-between items-center mb-4">
            <div className="flex-row items-center gap-2">
              <CalendarDays size={18} />
              <span style={{ fontWeight: 600, color: 'white' }}>Gardes Planifiées :</span>
            </div>
          </div>

          <div className="flex-col gap-3">
            {historyList.length === 0 ? (
              <p style={{ fontSize: '0.9rem', fontStyle: 'italic', textAlign: 'center', margin: '10px 0' }}>Aucune garde prévue pour le moment.</p>
            ) : (
              historyList.map(d => (
                <div key={d.day} className="flex-row justify-between items-center">
                  <div className="flex-row gap-2 items-center">
                    <span style={{ backgroundColor: 'var(--success-green-dark)', padding: '2px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600 }}>
                      {d.type}
                    </span>
                    <span style={{ fontSize: '0.9rem' }}>
                      {new Date(currentYear, currentMonth, d.day).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <div className="status-dot green"></div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderAdmin = () => (
    <div className="screen-container pb-24">
      <h2 style={{ marginBottom: '24px', color: 'var(--text-main)' }}>Administration</h2>

      {/* Spécialités */}
      <div className="card mb-4">
        <h3 style={{ fontSize: '1rem', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>Gérer les Spécialités</h3>
        <div className="flex-row gap-2 mb-4">
          <input type="text" className="profile-input" placeholder="Nouvelle spécialité" value={newSpec} onChange={e => setNewSpec(e.target.value)} />
          <button className="btn" style={{ background: 'var(--success-green-dark)', padding: '0 16px' }} onClick={() => { if (newSpec) { setGlobalSpecialties([...globalSpecialties, newSpec]); setNewSpec(''); } }}>
            <Plus size={20} color="white" />
          </button>
        </div>
        <div className="flex-col gap-2">
          {globalSpecialties.map((s, i) => (
            <div key={i} className="flex-row justify-between items-center" style={{ background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: '8px' }}>
              <span>{s}</span>
              <button onClick={() => setGlobalSpecialties(globalSpecialties.filter(x => x !== s))} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={18} color="var(--primary-red)" /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Casernes */}
      <div className="card mb-4">
        <h3 style={{ fontSize: '1rem', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>Gérer les Casernes</h3>
        <div className="flex-row gap-2 mb-4">
          <input type="text" className="profile-input" placeholder="Nouvelle caserne" value={newCaserne} onChange={e => setNewCaserne(e.target.value)} />
          <button className="btn" style={{ background: 'var(--success-green-dark)', padding: '0 16px' }} onClick={() => {
            if (newCaserne) {
              setCasernes([...casernes, { nom: newCaserne, effectifs: { responsable: 0, chefAgres: 1, chefEquipe: 0, equipier: 2, conducteurVL: 0, conducteurPL: 0 } }]);
              setNewCaserne('');
            }
          }}>
            <Plus size={20} color="white" />
          </button>
        </div>
        <div className="flex-col gap-2">
          {casernes.map((c, i) => (
            <div key={i} className="flex-row justify-between items-center" style={{ background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: '8px' }}>
              <span>{c.nom}</span>
              <button onClick={() => setCasernes(casernes.filter(x => x.nom !== c.nom))} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={18} color="var(--primary-red)" /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Paramétrage des effectifs requis */}
      <div className="card mb-4">
        <div className="flex-row justify-between items-center border-b border-white/10 pb-2 mb-3">
          <h3 style={{ fontSize: '1rem', margin: 0 }}>Besoins Opérationnels</h3>
          <select
            className="profile-input"
            style={{ width: 'auto', padding: '4px 8px' }}
            value={selectedAdminCaserneNom}
            onChange={(e) => setSelectedAdminCaserneNom(e.target.value)}
          >
            {casernes.map(c => <option key={c.nom} value={c.nom}>{c.nom}</option>)}
          </select>
        </div>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
          Définissez l'effectif minimum requis pour la caserne sélectionnée.
        </p>

        {(() => {
          const cTarget = casernes.find(c => c.nom === selectedAdminCaserneNom) || casernes[0];
          const updateEff = (field: string, val: number) => {
            setCasernes(prev => prev.map(c => c.nom === cTarget.nom ? { ...c, effectifs: { ...c.effectifs, [field]: val } } : c));
          };

          return (
            <div className="flex-col gap-3">
              <div className="flex-row justify-between items-center">
                <div className="flex-col">
                  <span style={{ fontSize: '0.9rem', color: 'white' }}>Res. de garde</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Requis: Adjudant min.</span>
                </div>
                <input type="number" min="0" className="profile-input" style={{ width: '60px', textAlign: 'center', padding: '6px' }} value={cTarget.effectifs.responsable} onChange={e => updateEff('responsable', parseInt(e.target.value) || 0)} />
              </div>

              <div className="flex-row justify-between items-center">
                <div className="flex-col">
                  <span style={{ fontSize: '0.9rem', color: 'white' }}>Chef d'agrès</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Requis: Sergent min.</span>
                </div>
                <input type="number" min="0" className="profile-input" style={{ width: '60px', textAlign: 'center', padding: '6px' }} value={cTarget.effectifs.chefAgres} onChange={e => updateEff('chefAgres', parseInt(e.target.value) || 0)} />
              </div>

              <div className="flex-row justify-between items-center">
                <div className="flex-col">
                  <span style={{ fontSize: '0.9rem', color: 'white' }}>Chef d'équipe</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Requis: Caporal min.</span>
                </div>
                <input type="number" min="0" className="profile-input" style={{ width: '60px', textAlign: 'center', padding: '6px' }} value={cTarget.effectifs.chefEquipe} onChange={e => updateEff('chefEquipe', parseInt(e.target.value) || 0)} />
              </div>

              <div className="flex-row justify-between items-center">
                <div className="flex-col">
                  <span style={{ fontSize: '0.9rem', color: 'white' }}>Équipier</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Requis: Sapeur min.</span>
                </div>
                <input type="number" min="0" className="profile-input" style={{ width: '60px', textAlign: 'center', padding: '6px' }} value={cTarget.effectifs.equipier} onChange={e => updateEff('equipier', parseInt(e.target.value) || 0)} />
              </div>

              <div className="flex-row justify-between items-center">
                <div className="flex-col">
                  <span style={{ fontSize: '0.9rem', color: 'white' }}>Conducteur VL</span>
                </div>
                <input type="number" min="0" className="profile-input" style={{ width: '60px', textAlign: 'center', padding: '6px' }} value={cTarget.effectifs.conducteurVL} onChange={e => updateEff('conducteurVL', parseInt(e.target.value) || 0)} />
              </div>

              <div className="flex-row justify-between items-center">
                <div className="flex-col">
                  <span style={{ fontSize: '0.9rem', color: 'white' }}>Conducteur PL</span>
                </div>
                <input type="number" min="0" className="profile-input" style={{ width: '60px', textAlign: 'center', padding: '6px' }} value={cTarget.effectifs.conducteurPL} onChange={e => updateEff('conducteurPL', parseInt(e.target.value) || 0)} />
              </div>
            </div>
          );
        })()}
      </div>

      {/* Alertes */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '8px' }}>Publier une Alerte</h3>
        <div className="flex-col gap-3 mb-4">
          <input type="text" className="profile-input" placeholder="Titre de l'alerte" value={newAlertTitle} onChange={e => setNewAlertTitle(e.target.value)} />
          <input type="text" className="profile-input" placeholder="Description" value={newAlertDesc} onChange={e => setNewAlertDesc(e.target.value)} />
          <button className="btn w-full mt-2" style={{ background: 'var(--warning-yellow)', color: 'black', fontWeight: 600 }} onClick={() => {
            if (newAlertTitle) {
              setAlertesList([...alertesList, { id: Date.now(), type: 'warning', titre: newAlertTitle, desc: newAlertDesc }]);
              setNewAlertTitle(''); setNewAlertDesc('');
            }
          }}>
            Publier l'alerte
          </button>
        </div>
        <div className="flex-col gap-2">
          {alertesList.map((a) => (
            <div key={a.id} className="flex-row justify-between items-center" style={{ background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: '8px', borderLeft: `4px solid ${a.type === 'critical' ? 'var(--primary-red)' : 'var(--warning-yellow)'}` }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{a.titre}</span>
              <button onClick={() => setAlertesList(alertesList.filter(x => x.id !== a.id))} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={18} color="var(--primary-red)" /></button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );


  return (
    <>
      {/* Top Header */}
      <header className="header">
        <div className="header-title">
          <Flame className="header-icon" fill="var(--primary-red)" />
          DispoFeu
        </div>
        <div style={{ position: 'relative' }}>
          <Bell size={24} color="var(--text-muted)" />
          <div style={{ position: 'absolute', top: 0, right: 0, width: 8, height: 8, backgroundColor: 'var(--primary-red)', borderRadius: '50%' }}></div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="content-area">
        {activeTab === 'statut' && renderStatut()}
        {activeTab === 'planning' && renderPlanning()}
        {activeTab === 'alertes' && renderAlertes()}
        {activeTab === 'echanges' && renderEchanges()}
        {activeTab === 'profil' && renderProfil()}
        {activeTab === 'admin' && renderAdmin()}
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <button className={`nav-item ${activeTab === 'statut' ? 'active' : ''}`} onClick={() => setActiveTab('statut')}>
          <Flame size={24} />
          <span>Statut</span>
        </button>
        <button className={`nav-item ${activeTab === 'planning' ? 'active' : ''}`} onClick={() => setActiveTab('planning')}>
          <CalendarDays size={24} />
          <span>Planning</span>
        </button>
        <button className={`nav-item ${activeTab === 'alertes' ? 'active' : ''}`} onClick={() => setActiveTab('alertes')}>
          <Bell size={24} />
          <span>Alertes</span>
        </button>
        <button className={`nav-item ${activeTab === 'profil' ? 'active' : ''}`} onClick={() => setActiveTab('profil')}>
          <User size={24} />
          <span>Profil</span>
        </button>
        <button className={`nav-item ${activeTab === 'admin' ? 'active' : ''}`} onClick={() => setActiveTab('admin')}>
          <Shield size={24} />
          <span>Admin</span>
        </button>
      </nav>
    </>
  );
}