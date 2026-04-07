// --- MOCK DATA ---
// Ces données seront remplacées par des appels Firebase/Supabase lors de l'intégration backend.

export interface Colleague {
  id: number;
  name: string;
  role: string;
  grade: string;
  dispo: boolean;
  shiftType: 'Jour' | 'Nuit' | '24H' | 'Aucun'; // Added for more granular simulation
  avatar: string;
  affectation: string;
}

export interface Caserne {
  nom: string;
  effectifs: {
    responsable: number;
    chefAgres: number;
    chefEquipe: number;
    equipier: number;
    conducteurVL: number;
    conducteurPL: number;
  };
}

// ============================================================
// HIÉRARCHIE DES GRADES SAPEURS-POMPIERS
// ============================================================
export interface GradeInfo {
  label: string;          // Libellé affiché
  niveau: number;         // 1 = le plus bas, 10 = le plus haut
  role: 'responsable' | 'chefAgres' | 'chefEquipe' | 'equipier'; // Rôle opérationnel par défaut
  qualifications: string[]; // Qualifications implicites du grade
}

export const GRADES_SP: GradeInfo[] = [
  { label: 'Sapeur 2ème classe',   niveau: 1, role: 'equipier',   qualifications: [] },
  { label: 'Sapeur 1ère classe',   niveau: 2, role: 'equipier',   qualifications: [] },
  { label: 'Caporal',              niveau: 3, role: 'equipier',   qualifications: [] },
  { label: 'Caporal-Chef',         niveau: 4, role: 'chefEquipe', qualifications: [] },
  { label: 'Sergent',              niveau: 5, role: 'chefAgres',  qualifications: ['CA1'] },
  { label: 'Sergent-Chef',         niveau: 6, role: 'chefAgres',  qualifications: ['CA1', 'CA2'] },
  { label: 'Adjudant',             niveau: 7, role: 'responsable', qualifications: ['CA1', 'CA2'] },
  { label: 'Adjudant-Chef',        niveau: 8, role: 'responsable', qualifications: ['CA1', 'CA2'] },
  { label: 'Lieutenant',           niveau: 9, role: 'responsable', qualifications: ['CA1', 'CA2'] },
  { label: 'Capitaine',            niveau: 10, role: 'responsable', qualifications: ['CA1', 'CA2'] },
  { label: 'Commandant',           niveau: 11, role: 'responsable', qualifications: ['CA1', 'CA2'] },
  { label: 'Lieutenant-Colonel',   niveau: 12, role: 'responsable', qualifications: ['CA1', 'CA2'] },
  { label: 'Colonel',              niveau: 13, role: 'responsable', qualifications: ['CA1', 'CA2'] },
];

// Compétences spécifiques (indépendantes du grade, issues des spécialités)
export const COMPETENCES_MAP: Record<string, keyof Caserne['effectifs']> = {
  'COD1': 'conducteurVL',
  'COD2': 'conducteurPL',
};

// Helper: trouve les infos d'un grade par son label
export const getGradeInfo = (label: string): GradeInfo | undefined =>
  GRADES_SP.find(g => g.label.toLowerCase() === label.toLowerCase());

// Helper: retourne le rôle opérationnel d'un grade
export const getRoleFromGrade = (gradeLabel: string): GradeInfo['role'] =>
  getGradeInfo(gradeLabel)?.role ?? 'equipier';

export const MOCK_COLLEAGUES: Colleague[] = [
  { id: 1, name: 'Jean M.',   role: 'Sergent',        grade: 'Sergent',        dispo: true,  shiftType: 'Jour', avatar: 'https://i.pravatar.cc/150?u=jean',   affectation: 'CIS Principal' },
  { id: 2, name: 'Sophie R.', role: 'Caporal',         grade: 'Caporal',        dispo: true,  shiftType: 'Nuit', avatar: 'https://i.pravatar.cc/150?u=sophie', affectation: 'CIS Principal' },
  { id: 3, name: 'Lucas T.',  role: 'Sapeur 1ère classe', grade: 'Sapeur 1ère classe', dispo: false, shiftType: 'Aucun', avatar: 'https://i.pravatar.cc/150?u=lucas',  affectation: 'CIS Nord' },
  { id: 4, name: 'David L.',  role: 'Sapeur 2ème classe', grade: 'Sapeur 2ème classe', dispo: true, shiftType: '24H', avatar: 'https://i.pravatar.cc/150?u=david',  affectation: 'CIS Principal' },
  { id: 5, name: 'Emma C.',   role: 'Caporal-Chef',    grade: 'Caporal-Chef',   dispo: true,  shiftType: 'Jour', avatar: 'https://i.pravatar.cc/150?u=emma',   affectation: 'CIS Sud' },
];

export const MOCK_CASERNES: Caserne[] = [
  { nom: 'CIS Principal', effectifs: { responsable: 1, chefAgres: 1, chefEquipe: 1, equipier: 3, conducteurVL: 1, conducteurPL: 1 } },
  { nom: 'CIS Nord',      effectifs: { responsable: 0, chefAgres: 1, chefEquipe: 1, equipier: 2, conducteurVL: 1, conducteurPL: 0 } },
  { nom: 'CIS Sud',       effectifs: { responsable: 0, chefAgres: 1, chefEquipe: 0, equipier: 2, conducteurVL: 0, conducteurPL: 1 } }
];

export const ALL_SPECIALTIES = [
  'Incendie', 'Secours Routier', 'FDF', 'SAV', 'Plongeur', 'Grimp', 'COD1', 'COD2'
];