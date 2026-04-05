import { useState } from 'react';
import { Flame, CalendarDays, Bell, Repeat, User, AlertTriangle } from 'lucide-react';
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
  const [isDispo, setIsDispo] = useState(true);

  // --- SCREENS ---

  const renderStatut = () => (
    <div className="screen-container">
      <div className="date-header">
        <div className="date-title">Aujourd'hui</div>
        <div className="date-subtitle">Journée 08:00 - 18:00</div>
      </div>

      <div 
        className={`dispo-toggle-container ${isDispo ? 'disponible' : 'indisponible'}`}
        onClick={() => setIsDispo(!isDispo)}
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

  const renderPlanning = () => {
    const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const mockDates = Array.from({length: 30}, (_, i) => {
      const isWeekend = (i+1) % 7 === 6 || (i+1) % 7 === 0;
      return { day: i + 1, dispo: isWeekend ? false : (i % 3 === 0) };
    });

    return (
      <div className="screen-container">
        <div className="date-header">
          <div className="date-title">Avril 2026</div>
        </div>
        
        <div className="card">
          <div className="calendar-grid">
            {days.map(d => <div key={d} className="calendar-day-header">{d}</div>)}
            <div className="calendar-day empty"></div>
            <div className="calendar-day empty"></div>
            {mockDates.map((d, i) => (
              <div key={i} className={`calendar-day ${d.dispo ? 'dispo' : 'indispo'}`}>
                {d.day}
              </div>
            ))}
          </div>
        </div>
        
        <div className="card mt-4">
          <h2>Ma Disponibilité</h2>
          <div className="flex-row justify-between items-center mb-4">
            <span>Mardi 14 Avril</span>
            <span style={{backgroundColor: 'var(--success-green-dark)', padding: '4px 10px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 600}}>Disponible</span>
          </div>
          <button className="btn btn-primary">Modifier ma Dispo</button>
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
