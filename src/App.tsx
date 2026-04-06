import { useState } from 'react';
import { Flame, CalendarDays, Bell, Repeat, User, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react';
import './index.css';

// --- MOCK DATA ---
const colleagues = [
  { id: 1, name: 'Jean M.', role: "Chef d'Agrès", dispo: true, avatar: 'https://i.pravatar.cc/150?u=jean' },
  { id: 2, name: 'Sophie R.', role: 'Équipière', dispo: true, avatar: 'https://i.pravatar.cc/150?u=sophie' },
  { id: 3, name: 'Lucas T.', role: 'Équipier', dispo: false, avatar: 'https://i.pravatar.cc/150?u=lucas' },
  { id: 4, name: 'David L.', role: 'Équipier', dispo: false, avatar: 'https://i.pravatar.cc/150?u=david' },
  { id: 5, name: 'Emma C.', role: 'Équipière', dispo: true, avatar: 'https://i.pravatar.cc/150?u=emma' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('statut');

  // Real Date Logic
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const currentDay = today.getDate();
  const startDay = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7; // 0=Monday
  const numDays = new Date(currentYear, currentMonth + 1, 0).getDate();
  const monthName = today.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const capitalizedMonthName = monthName.charAt(0).toUpperCase() + monthName.slice(1);

  // States for planning
  const [selectedDate, setSelectedDate] = useState(currentDay);
  const [shiftType, setShiftType] = useState('24H'); // 'Jour', 'Nuit', '24H'
  const [planningData, setPlanningData] = useState(() => 
    Array.from({length: numDays}, (_, i) => {
      const dayOfWeek = (startDay + i) % 7;
      const isWeekend = dayOfWeek === 5 || dayOfWeek === 6;
      return { 
        day: i + 1, 
        dispo: !isWeekend,
        type: isWeekend ? 'Nuit' : '24H' // Default mock data
      };
    })
  );

  const updateDayDispo = (day: number, isAvailable: boolean) => {
    setPlanningData(prev => prev.map(d => d.day === day ? { ...d, dispo: isAvailable, type: shiftType } : d));
    setSelectedDate(day);
  };

  // --- SCREENS ---

  const renderStatut = () => {
    const todayData = planningData.find(d => d.day === selectedDate);
    const isDispo = todayData ? todayData.dispo : false;
    
    return (
      <div className="screen-container">
        <div className="date-header flex-row items-center justify-between" style={{padding: '0 10px', marginBottom: '24px'}}>
          <button 
            className="btn" 
            style={{width: '40px', height: '40px', padding: 0, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', flexShrink: 0}}
            onClick={() => setSelectedDate(Math.max(1, selectedDate - 1))}
          >
            <ChevronLeft size={20} color="white" />
          </button>
          
          <div className="flex-col items-center">
            <div className="date-title" style={{fontSize: '1.2rem', textTransform: 'capitalize'}}>
              {selectedDate === currentDay ? "Aujourd'hui" : new Date(currentYear, currentMonth, selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
            <div className="date-subtitle" style={{marginTop: '4px'}}>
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
            style={{width: '40px', height: '40px', padding: 0, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', flexShrink: 0}}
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
          <div className="list-item">
            <img src="https://i.pravatar.cc/150?u=moi" alt="Moi" className="avatar" />
            <div className="user-info">
              <div className="user-name">Moi (Vous)</div>
              <div className="user-role">Équipier</div>
            </div>
            <div className="status-indicator">
              {isDispo ? <span className="text-green">Dispo</span> : <span className="text-red">Indispo</span>}
              <div className={`status-dot ${isDispo ? 'green' : 'red'}`}></div>
            </div>
          </div>
          
          {colleagues.map(c => (
            <div key={c.id} className="list-item">
              <img src={c.avatar} alt={c.name} className="avatar" />
              <div className="user-info">
                <div className="user-name">{c.name}</div>
                <div className="user-role">{c.role}</div>
              </div>
              <div className="status-indicator">
                {c.dispo ? <div className="status-dot green"></div> : <span className="text-red" style={{fontSize: '0.75rem'}}>Indispo</span>}
              </div>
            </div>
          ))}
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
          <div className="date-title" style={{textTransform: 'capitalize'}}>{capitalizedMonthName}</div>
        </div>

        {/* Shift Selector */}
        <div className="shift-selector">
          {['Jour', 'Nuit', '24H'].map(type => (
            <button 
              key={type} 
              className={`shift-btn ${shiftType === type ? 'active' : ''}`}
              onClick={() => setShiftType(type)}
            >
              <span style={{fontSize: '1.2rem', marginBottom: '2px'}}>
                {type === 'Jour' && '☀️'}
                {type === 'Nuit' && '🌙'}
                {type === '24H' && '🚒'}
              </span>
              <span>{type}</span>
            </button>
          ))}
        </div>
        
        <div className="card">
          <div className="calendar-grid">
            {days.map(d => <div key={d} className="calendar-day-header">{d}</div>)}
            {Array.from({length: startDay}).map((_, i) => (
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
                    <div className="shift-icon-center" style={{opacity: 0.3, fontSize: '0.9rem'}}>✖️</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        <div className="card mt-4">
          <h2 style={{fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '12px', letterSpacing: '1px'}}>MA DISPONIBILITÉ :</h2>
          
          <div className="flex-row justify-between items-center bg-black/30 p-4 rounded-xl border border-white/5 shadow-inner">
            <div className="flex-col">
              <span style={{fontSize: '1.1rem', fontWeight: 800, color: 'white', textTransform: 'capitalize'}}>
                {new Date(currentYear, currentMonth, selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' })}
              </span>
              <span style={{fontSize: '0.85rem', color: 'var(--text-muted)'}}>Créneau {currentDayData?.dispo ? currentDayData.type : shiftType}</span>
            </div>
            
            <div className={`availability-badge ${currentDayData?.dispo ? 'badge-dispo' : 'badge-indispo'}`}>
              {currentDayData?.dispo ? 'Disponible' : 'Indisponible'}
            </div>
          </div>

          <div className="flex-row gap-3 mt-4">
            <button 
              className="btn" 
              onClick={() => updateDayDispo(selectedDate, true)}
              style={{
                flex: 1,
                background: currentDayData?.dispo ? 'rgba(255,255,255,0.1)' : 'var(--success-green-dark)',
                color: 'white',
                border: currentDayData?.dispo ? '1px solid var(--success-green)' : 'none'
              }}
            >
              Disponible {shiftType}
            </button>
            <button 
              className="btn" 
              onClick={() => updateDayDispo(selectedDate, false)}
              style={{
                flex: 1,
                background: !currentDayData?.dispo ? 'var(--primary-red)' : 'rgba(255,255,255,0.1)',
                color: 'white'
              }}
            >
              Absent
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderAlertes = () => (
    <div className="screen-container">
      <h2 style={{borderBottom: '2px solid var(--primary-red)', paddingBottom: '8px', marginBottom: '24px'}}>Alertes</h2>
      
      <div className="alert-box">
        <div className="flex-row items-center gap-2 mb-2" style={{color: 'var(--warning-yellow)', fontWeight: 600}}>
          <AlertTriangle size={20} />
          <span>Effectif insuffisant ce soir :</span>
        </div>
        <p style={{marginLeft: '28px', color: '#fff'}}>Manque 2 Équipiers !</p>
      </div>

      <div className="alert-box critical">
        <div className="flex-row items-center gap-2 mb-2" style={{color: 'var(--primary-red)', fontWeight: 600}}>
          <Bell size={20} />
          <span>Alerte : Risque de sous-effectif</span>
        </div>
        <p style={{marginLeft: '28px', color: '#fff'}}>Pour la prochaine garde de nuit.</p>
      </div>
    </div>
  );

  const renderEchanges = () => (
    <div className="screen-container">
      <h2 style={{borderBottom: '2px solid var(--border-color)', paddingBottom: '8px', marginBottom: '24px'}}>Proposer un Échange</h2>
      
      <div className="card">
        <p className="mb-2">Ma Garde :</p>
        <div className="flex-row justify-between items-center mb-4" style={{borderBottom: '1px solid var(--border-color)', paddingBottom: '16px'}}>
          <span style={{fontWeight: 600, color: 'white'}}>Vendredi 24 Avril</span>
          <span style={{color: 'var(--text-muted)'}}>Nuit</span>
        </div>

        <p className="mb-2 mt-4">Échanger avec :</p>
        <div className="flex-row justify-between items-center mb-6" style={{backgroundColor: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px'}}>
          <div className="flex-row items-center gap-2">
            <img src="https://i.pravatar.cc/150?u=sophie" alt="Sophie" className="avatar" style={{width: 32, height: 32}} />
            <span style={{color: 'white', fontWeight: 500}}>Sophie R.</span>
          </div>
          <span style={{color: 'var(--text-muted)'}}>▼</span>
        </div>

        <button className="btn btn-primary">Envoyer la Demande</button>
      </div>
    </div>
  );

  const renderProfil = () => (
    <div className="screen-container">
      <div className="flex-col items-center mb-6">
        <img src="https://i.pravatar.cc/150?u=moi" alt="Profile" style={{width: 100, height: 100, borderRadius: '50%', objectFit: 'cover', marginBottom: '16px', border: '3px solid var(--border-color)'}} />
        <h2 style={{marginBottom: '4px'}}>Sébastien D.</h2>
        <span style={{color: 'var(--text-muted)', fontSize: '0.9rem'}}>Chef d'Agrès</span>
      </div>

      <div className="card">
        <div className="flex-row items-center gap-2 mb-2">
          <Flame size={18} color="var(--primary-red)" />
          <span style={{fontWeight: 600, color: 'white'}}>Spécialités :</span>
        </div>
        <p style={{marginLeft: '26px'}}>Incendie, Secours Routier</p>
      </div>

      <div className="card">
        <div className="flex-row justify-between items-center mb-4">
          <div className="flex-row items-center gap-2">
            <CalendarDays size={18} />
            <span style={{fontWeight: 600, color: 'white'}}>Historique des Gardes :</span>
          </div>
          <span style={{color: 'var(--text-muted)'}}>{'>'}</span>
        </div>
        
        <div className="flex-col gap-3">
          <div className="flex-row justify-between items-center">
            <div className="flex-row gap-2 items-center">
              <span style={{backgroundColor: 'var(--success-green-dark)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem'}}>Dispo</span>
              <span>Lundi 13 Avril</span>
            </div>
            <div className="status-dot green"></div>
          </div>
          <div className="flex-row justify-between items-center">
            <div className="flex-row gap-2 items-center">
              <span style={{backgroundColor: 'var(--primary-red)', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem'}}>Indispo</span>
              <span>Dimanche 12 Avril</span>
            </div>
            <div className="status-dot red"></div>
          </div>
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
        <div style={{position: 'relative'}}>
          <Bell size={24} color="var(--text-muted)" />
          <div style={{position: 'absolute', top: 0, right: 0, width: 8, height: 8, backgroundColor: 'var(--primary-red)', borderRadius: '50%'}}></div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="content-area">
        {activeTab === 'statut' && renderStatut()}
        {activeTab === 'planning' && renderPlanning()}
        {activeTab === 'alertes' && renderAlertes()}
        {activeTab === 'echanges' && renderEchanges()}
        {activeTab === 'profil' && renderProfil()}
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
        <button className={`nav-item ${activeTab === 'echanges' ? 'active' : ''}`} onClick={() => setActiveTab('echanges')}>
          <Repeat size={24} />
          <span>Échanges</span>
        </button>
        <button className={`nav-item ${activeTab === 'profil' ? 'active' : ''}`} onClick={() => setActiveTab('profil')}>
          <User size={24} />
          <span>Profil</span>
        </button>
      </nav>
    </>
  );
}
