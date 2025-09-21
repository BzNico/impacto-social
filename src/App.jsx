import React, { useState, useEffect, useRef, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import { 
    getAuth, 
    onAuthStateChanged, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    signInWithCustomToken
} from 'firebase/auth';
import { 
    getFirestore, 
    collection, 
    doc, 
    addDoc, 
    setDoc, 
    getDoc, 
    onSnapshot, 
    query, 
    where, 
    updateDoc, 
    deleteDoc, 
    arrayUnion, 
    arrayRemove,
    increment,
    Timestamp
} from 'firebase/firestore';

// --- ÍCONOS SVG COMO COMPONENTENTEs ---
const MenuIcon = ({ className }) => (<svg className={className} stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>);
const BellIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>);
const SunIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>);
const MoonIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>);
const SearchIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>);
const EyeIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path></svg>);
const EyeOffIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a10.007 10.007 0 011.334-3.376M4 4l16 16M11.29 11.29a3 3 0 014.242 0M19.542 12c-1.274 4.057-5.064 7-9.542 7-1.42 0-2.773-.347-4-1"></path></svg>);
const XIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>);
const PlusIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>);
const ChevronDownIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>);
const HeartIcon = ({ className, filled }) => (<svg className={className} fill={filled ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 016.364 0L12 7.636l1.318-1.318a4.5 4.5 0 116.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z"></path></svg>);
const ChatIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>);
const FilterIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2zM3 16a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z"></path></svg>);
const TrashIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>);
const PencilIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z"></path></svg>);
const DownloadIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>);
const CalendarIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>);
const HomeIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>);
const BriefcaseIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>);
const UsersIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656-.126-1.283.356-1.857m0 0a3.004 3.004 0 015.288 0M12 14a3 3 0 100-6 3 3 0 000 6z"></path></svg>);
const ChartBarIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>);
const MailIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>);
const LockClosedIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>);
const UserCircleIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>);
const OfficeBuildingIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>);
const SendIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>);
const CogIcon = ({ className }) => (<svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>);
const SpinnerIcon = ({ className }) => (<svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.25"></circle><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" opacity="0.75"></path></svg>);


// --- DATOS ESTÁTICOS Y CONFIGURACIÓN ---
const UNIVERSITIES = ["Universidad del Valle", "Universidad Mayor de San Simón", "Universidad Autónoma Gabriel René Moreno", "Universidad Católica Boliviana", "Universidad Evangélica Boliviana"];
const APP_ID = typeof __app_id !== 'undefined' ? __app_id : 'impacto-social-beta';

// --- INICIALIZACIÓN DE FIREBASE ---
let firebaseApp, auth, db;
try {
    const firebaseConfig = JSON.parse(import.meta.env.VITE_FIREBASE_CONFIG || '{}');
    if (Object.keys(firebaseConfig).length > 0) {
        firebaseApp = initializeApp(firebaseConfig);
        auth = getAuth(firebaseApp);
        db = getFirestore(firebaseApp);
    } else {
        console.warn("Firebase config is empty. App will run without a database connection.");
    }
} catch (error) {
    console.error("Error initializing Firebase:", error);
}

// --- Rutas de Firestore ---
const publicDataPath = (collectionName) => `artifacts/${APP_ID}/public/data/${collectionName}`;

// --- COMPONENTES ---

const AuthLayout = ({ title, children }) => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="w-full max-w-md">
            <h1 className="text-3xl font-bold text-center text-blue-600 dark:text-blue-400 mb-2">Impacto Social</h1>
            <p className="text-center text-gray-500 dark:text-gray-400 mb-8">{title}</p>
            <div className="bg-white dark:bg-gray-800 shadow-2xl rounded-2xl p-8">{children}</div>
        </div>
    </div>
);

const LoginPage = ({ onLogin, onNavigate, isAuthenticating }) => { 
    const [email, setEmail] = useState(''); 
    const [password, setPassword] = useState(''); 
    const [error, setError] = useState(''); 
    const [showPassword, setShowPassword] = useState(false); 
    const handleSubmit = async (e) => { 
        e.preventDefault(); 
        setError(''); 
        const result = await onLogin(email, password); 
        if (!result.success) setError(result.error); 
    }; 
    return (
        <AuthLayout title="Bienvenido de nuevo">
            <form onSubmit={handleSubmit} className="space-y-6">
                {error && <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-sm">{error}</div>}
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                    <div className="relative">
                        <MailIcon className="h-5 w-5 text-gray-400 absolute top-1/2 left-3 transform -translate-y-1/2" />
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-gray-700"/>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contraseña</label>
                    <div className="relative">
                        <LockClosedIcon className="h-5 w-5 text-gray-400 absolute top-1/2 left-3 transform -translate-y-1/2" />
                        <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-gray-700"/>
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">{showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}</button>
                    </div>
                </div>
                <button type="submit" disabled={isAuthenticating} className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-300 flex items-center justify-center disabled:opacity-50">
                    {isAuthenticating && <SpinnerIcon className="animate-spin h-5 w-5 mr-3"/>}
                    <span>{isAuthenticating ? 'Ingresando...' : 'Iniciar Sesión'}</span>
                </button>
            </form>
            <p className="mt-6 text-center text-sm">¿No tienes una cuenta?{' '}
                <a href="#" onClick={(e) => {e.preventDefault(); onNavigate('register');}} className="font-medium text-blue-600 hover:text-blue-500">Regístrate</a>
            </p>
        </AuthLayout>
    );
};

const RegisterPage = ({ onRegister, onNavigate, isAuthenticating }) => { const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [university, setUniversity] = useState(UNIVERSITIES[0]); const [error, setError] = useState(''); const [showPassword, setShowPassword] = useState(false); const handleSubmit = async (e) => { e.preventDefault(); setError(''); const result = await onRegister({ name, email, password, university }); if (!result.success) setError(result.error); }; return (<AuthLayout title="Crea tu cuenta para empezar"><form onSubmit={handleSubmit} className="space-y-4">{error && <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-sm">{error}</div>}<div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre Completo</label><div className="relative"><UserCircleIcon className="h-5 w-5 text-gray-400 absolute top-1/2 left-3 transform -translate-y-1/2" /><input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-gray-700"/></div></div><div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label><div className="relative"><MailIcon className="h-5 w-5 text-gray-400 absolute top-1/2 left-3 transform -translate-y-1/2" /><input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-gray-700"/></div></div><div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contraseña</label><div className="relative"><LockClosedIcon className="h-5 w-5 text-gray-400 absolute top-1/2 left-3 transform -translate-y-1/2" /><input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required className="w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-gray-700"/><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-400 hover:text-gray-600">{showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}</button></div></div><div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Universidad</label><div className="relative"><OfficeBuildingIcon className="h-5 w-5 text-gray-400 absolute top-1/2 left-3 transform -translate-y-1/2" /><select value={university} onChange={e => setUniversity(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-gray-700 appearance-none">{UNIVERSITIES.map(u => <option key={u} value={u}>{u}</option>)}</select><ChevronDownIcon className="w-5 h-5 text-gray-400 absolute top-1/2 right-3 transform -translate-y-1/2 pointer-events-none" /></div></div><button type="submit" disabled={isAuthenticating} className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-300 flex items-center justify-center disabled:opacity-50">{isAuthenticating && <SpinnerIcon className="animate-spin h-5 w-5 mr-3"/>}<span>{isAuthenticating ? 'Registrando...' : 'Crear Cuenta'}</span></button></form><p className="mt-6 text-center text-sm">¿Ya tienes una cuenta?{' '}<a href="#" onClick={(e) => { e.preventDefault(); onNavigate('login'); }} className="font-medium text-blue-600 hover:text-blue-500">Inicia Sesión</a></p></AuthLayout>);};

const Header = ({ user, onMenuClick, onNotificationsClick, toggleDarkMode, darkMode, unreadCount, searchTerm, setSearchTerm, onNavigate }) => (
    <header className="fixed top-0 left-0 right-0 z-40 bg-white dark:bg-gray-800 shadow-md h-16 flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center space-x-4">
            <button id="menu-button" onClick={onMenuClick} className="text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400"><MenuIcon className="h-6 w-6" /></button>
            <div className="hidden md:block text-xl font-bold text-blue-600 dark:text-blue-400">Impacto Social</div>
        </div>
        <div className="flex-1 max-w-xl mx-4">
            <div className="relative">
                <input type="text" placeholder="Buscar proyectos, oportunidades..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full h-10 pl-10 pr-4 rounded-full bg-gray-100 dark:bg-gray-700 border border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 transition" />
                <SearchIcon className="h-5 w-5 text-gray-400 absolute top-1/2 left-3 transform -translate-y-1/2" />
            </div>
        </div>
        <div className="flex items-center space-x-4">
            <button onClick={toggleDarkMode} className="text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400">{darkMode ? <SunIcon className="h-6 w-6" /> : <MoonIcon className="h-6 w-6" />}</button>
            <div className="relative">
                <button onClick={onNotificationsClick} className="text-gray-500 dark:text-gray-400 hover:text-blue-500 dark:hover:text-blue-400">
                    <BellIcon className="h-6 w-6" />
                    {unreadCount > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-xs items-center justify-center">{unreadCount}</span></span>}
                </button>
            </div>
            <button onClick={() => onNavigate('profile')} className="flex items-center space-x-2">
                <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-full object-cover border-2 border-blue-500" />
                <span className="hidden lg:block font-semibold text-sm">{user.name}</span>
            </button>
        </div>
    </header>
);

const Sidebar = React.forwardRef(({ isOpen, onNavigate, onLogout, isAdmin }, ref) => {
    const navItems = [
        { name: 'Inicio', icon: <HomeIcon className="h-5 w-5" />, page: 'dashboard' },
        { name: 'Proyectos RSU', icon: <BriefcaseIcon className="h-5 w-5" />, page: 'projects' },
        { name: 'Oportunidades', icon: <OfficeBuildingIcon className="h-5 w-5" />, page: 'opportunities' },
        { name: 'Mis Grupos', icon: <UsersIcon className="h-5 w-5" />, page: 'groups' },
        { name: 'Mensajes', icon: <MailIcon className="h-5 w-5" />, page: 'chat' },
        { name: 'Calendario', icon: <CalendarIcon className="h-5 w-5" />, page: 'calendar' },
        { name: 'Clasificación', icon: <ChartBarIcon className="h-5 w-5" />, page: 'leaderboard' },
        { name: 'Mi Perfil', icon: <UserCircleIcon className="h-5 w-5" />, page: 'profile' },
    ];
    if (isAdmin) navItems.push({ name: 'Admin Panel', icon: <CogIcon className="h-5 w-5" />, page: 'admin' });
    return (
        <aside ref={ref} className={`fixed top-0 left-0 h-full w-64 bg-white dark:bg-gray-800 shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="p-4 border-b border-gray-200 dark:border-gray-700"><h2 className="text-2xl font-bold text-blue-600 dark:text-blue-400">Impacto Social</h2></div>
            <nav className="mt-4 flex flex-col justify-between h-[calc(100%-80px)]">
                <ul>{navItems.map(item => (<li key={item.name}><a href="#" onClick={(e) => { e.preventDefault(); onNavigate(item.page); }} className="flex items-center px-4 py-3 text-gray-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg mx-2 transition-colors duration-200">{item.icon}<span className="ml-3 font-medium">{item.name}</span></a></li>))}</ul>
                <div><a href="#" onClick={(e) => { e.preventDefault(); onLogout(); }} className="flex items-center px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg mx-2 transition-colors duration-200"><svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg><span className="ml-3 font-medium">Cerrar Sesión</span></a></div>
            </nav>
        </aside>
    );
});

// ... El resto de los componentes van aquí (DashboardPage, etc.)

function App() {
    // --- ESTADOS PRINCIPALES ---
    const [darkMode, setDarkMode] = useState(false);
    const [page, setPage] = useState({ name: 'login', params: {} });
    const [currentUser, setCurrentUser] = useState(null); 
    const [currentUserData, setCurrentUserData] = useState(null); 
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthenticating, setIsAuthenticating] = useState(false);

    // --- ESTADOS DE DATOS ---
    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [opportunities, setOpportunities] = useState([]);
    const [feed, setFeed] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [chats, setChats] = useState([]);
    const [calendarEvents, setCalendarEvents] = useState([]);
    
    // --- REFERENCIAS ---
    const notificationsRef = useRef(null);
    const sidebarRef = useRef(null);
    
    // --- EFECTOS ---
    useEffect(() => {
        if (!auth) {
             setIsLoading(false);
             return;
        }

        const authUnsubscribe = onAuthStateChanged(auth, async user => {
            if (user) {
                setCurrentUser(user);
                const userDocRef = doc(db, publicDataPath('users'), user.uid);
                const userUnsubscribe = onSnapshot(userDocRef, (doc) => {
                    if (doc.exists()) {
                        setCurrentUserData({ id: doc.id, ...doc.data() });
                    } else {
                        setCurrentUserData(null);
                    }
                    setIsLoading(false);
                });
                return () => userUnsubscribe();
            } else {
                setCurrentUser(null);
                setCurrentUserData(null);
                setIsLoading(false);
            }
        });
        
        (async () => {
            if (auth && typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
                 try {
                    await signInWithCustomToken(auth, __initial_auth_token);
                } catch (error) {
                    console.error("Firebase auth token sign-in failed:", error);
                }
            }
        })();

        return () => authUnsubscribe();
    }, []);

    useEffect(() => {
        if (!db || !currentUserData) {
            setProjects([]); setOpportunities([]); setFeed([]); setUsers([]); return;
        };
        
        const qProjects = query(collection(db, publicDataPath('projects')), where('universities', 'array-contains-any', ['all', currentUserData.university]));
        const projectsUnsubscribe = onSnapshot(qProjects, snapshot => {
            const projectsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setProjects(projectsData);
            const enrolledProjects = projectsData.filter(p => currentUserData.enrolledProjectIds?.includes(p.id));
            const newCalendarEvents = enrolledProjects.map(p => ({ date: p.startDate, title: p.title, color: 'green' }));
            setCalendarEvents(newCalendarEvents);
        });
        const qOpportunities = query(collection(db, publicDataPath('opportunities')), where('universities', 'array-contains-any', ['all', currentUserData.university]));
        const opportunitiesUnsubscribe = onSnapshot(qOpportunities, snapshot => setOpportunities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
        const qFeed = query(collection(db, publicDataPath('feed'))); 
        const feedUnsubscribe = onSnapshot(qFeed, snapshot => setFeed(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
        const qUsers = query(collection(db, publicDataPath('users')));
        const usersUnsubscribe = onSnapshot(qUsers, snapshot => setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))));

        return () => { projectsUnsubscribe(); opportunitiesUnsubscribe(); feedUnsubscribe(); usersUnsubscribe(); };
    }, [currentUserData, db]);

    useEffect(() => { if (darkMode) document.documentElement.classList.add('dark'); else document.documentElement.classList.remove('dark'); }, [darkMode]);
    useEffect(() => {
        function handleClickOutside(event) {
            if (notificationsRef.current && !notificationsRef.current.contains(event.target)) setNotificationsOpen(false);
            if (sidebarRef.current && !sidebarRef.current.contains(event.target) && !event.target.closest('#menu-button')) setSidebarOpen(false);
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // --- MANEJADORES DE ESTADO Y LÓGICA ---
    const handleNavigation = (pageName, params = {}) => setPage({ name: pageName, params });

    const handleLogin = async (email, password) => {
        if (!auth) return { success: false, error: "Servicio de autenticación no disponible." };
        setIsAuthenticating(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            setIsAuthenticating(false);
            return { success: true };
        } catch (error) {
            setIsAuthenticating(false);
            let message = "Ocurrió un error inesperado.";
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                message = "El correo o la contraseña son incorrectos.";
            }
            return { success: false, error: message };
        }
    };
    
    const handleRegister = async (newUser) => {
        if (!auth || !db) return { success: false, error: "Servicio de registro no disponible." };
        setIsAuthenticating(true);
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, newUser.email, newUser.password);
            const user = userCredential.user;
            const userDoc = {
                name: newUser.name, email: user.email, university: newUser.university,
                avatar: `https://i.pravatar.cc/150?u=${user.uid}`, hours: 0, completedProjects: 0,
                enrolledProjectIds: [], appliedOpportunityIds: [], likedPostIds: [],
            };
            await setDoc(doc(db, publicDataPath('users'), user.uid), userDoc);
            setIsAuthenticating(false);
            return { success: true };
        } catch (error) {
            setIsAuthenticating(false);
            let message = "Ocurrió un error inesperado.";
            if (error.code === 'auth/email-already-in-use') {
                message = "Este correo electrónico ya está registrado.";
            }
            return { success: false, error: message };
        }
    };

    const handleLogout = async () => { if (!auth) return; await signOut(auth); setCalendarEvents([]); handleNavigation('login'); };
    const toggleDarkMode = () => setDarkMode(!darkMode);
    const handleEnroll = async (projectId) => { if (!db || !currentUser) return; const userDocRef = doc(db, publicDataPath('users'), currentUser.uid); const projectDocRef = doc(db, publicDataPath('projects'), projectId); await updateDoc(userDocRef, { enrolledProjectIds: arrayUnion(projectId) }); await updateDoc(projectDocRef, { enrolledUsers: arrayUnion(currentUser.uid) }); };
    const handleApply = async (opportunityId) => { if (!db || !currentUser) return; const userDocRef = doc(db, publicDataPath('users'), currentUser.uid); await updateDoc(userDocRef, { appliedOpportunityIds: arrayUnion(opportunityId) }); };
    const handleLike = async (postId) => { if (!db || !currentUser) return; const postDocRef = doc(db, publicDataPath('feed'), postId); const post = feed.find(p => p.id === postId); if (post.likedBy?.includes(currentUser.uid)) { await updateDoc(postDocRef, { likedBy: arrayRemove(currentUser.uid), likes: increment(-1) }); } else { await updateDoc(postDocRef, { likedBy: arrayUnion(currentUser.uid), likes: increment(1) }); }};
    const handlePost = async (content) => { if (!db || !currentUser) return; await addDoc(collection(db, publicDataPath('feed')), { userId: currentUser.uid, content, image: null, likes: 0, comments: 0, likedBy: [], createdAt: Timestamp.now() }); };
    
    const unreadNotificationsCount = notifications.filter(n => !n.read).length;
    
    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-900"><SpinnerIcon className="animate-spin h-8 w-8 text-white"/></div>;
    }
    
    // --- LÓGICA DE RENDERIZADO PRINCIPAL ---
    const renderContent = () => {
        if (!currentUserData) {
            switch (page.name) {
                case 'register':
                    return <RegisterPage onRegister={handleRegister} onNavigate={handleNavigation} isAuthenticating={isAuthenticating} />;
                default:
                    return <LoginPage onLogin={handleLogin} onNavigate={handleNavigation} isAuthenticating={isAuthenticating} />;
            }
        }

        switch (page.name) {
            case 'dashboard':
            case 'login': // Redirigir si está logueado
            case 'register': // Redirigir si está logueado
                return <DashboardPage user={currentUserData} feed={feed} projects={projects} onNavigate={handleNavigation} users={users} onPost={handlePost} onLike={handleLike} />;
            case 'projects':
                return <ProjectsPage projects={projects} searchTerm={searchTerm} user={currentUserData} onNavigate={handleNavigation} />;
            case 'opportunities':
                return <OpportunitiesPage opportunities={opportunities} searchTerm={searchTerm} user={currentUserData} onNavigate={handleNavigation} />;
            case 'detail':
                const allItems = [...projects, ...opportunities];
                const item = allItems.find(i => i.id === page.params.id);
                return <DetailPage item={item} type={page.params.type} user={currentUserData} onEnroll={handleEnroll} onApply={handleApply} />;
            case 'groups':
                const userProjects = projects.filter(p => currentUserData.enrolledProjectIds?.includes(p.id));
                return <MyGroupsPage projects={userProjects} onNavigate={handleNavigation} />;
            case 'chat':
                return <ChatPage chats={chats} setChats={setChats} currentUser={currentUserData} users={users} />;
            case 'calendar':
                return <CalendarPage events={calendarEvents} />;
            case 'leaderboard':
                return <LeaderboardPage users={users} currentUser={currentUserData} />;
            case 'profile':
                return <ProfilePage user={currentUserData} onUpdateUser={async (updatedUser) => {
                    const userDocRef = doc(db, publicDataPath('users'), currentUser.uid);
                    await updateDoc(userDocRef, { name: updatedUser.name, avatar: updatedUser.avatar });
                }} />;
            case 'admin':
                return currentUserData.email === 'admin@impacto.social' ? 
                    <AdminPanel 
                        projects={projects} opportunities={opportunities}
                        users={users} feed={feed}
                    /> : <div className="p-8 text-red-500">Acceso denegado.</div>;
            default:
                return <div>Página no encontrada</div>;
        }
    };

    return (
        <div className={`min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans transition-colors duration-300 ${currentUserData ? 'pt-16' : ''}`}>
            {currentUserData && (
                <>
                    <Header user={currentUserData} onMenuClick={() => setSidebarOpen(!sidebarOpen)} onNotificationsClick={() => setNotificationsOpen(!notificationsOpen)} toggleDarkMode={toggleDarkMode} darkMode={darkMode} unreadCount={unreadNotificationsCount} searchTerm={searchTerm} setSearchTerm={setSearchTerm} onNavigate={handleNavigation} />
                    <Sidebar isOpen={sidebarOpen} ref={sidebarRef} onNavigate={handleNavigation} onLogout={handleLogout} isAdmin={currentUserData.email === 'admin@impacto.social'} />
                    {notificationsOpen && <NotificationPanel ref={notificationsRef} notifications={notifications} setNotifications={setNotifications} />}
                </>
            )}
            <main className={`${currentUserData ? 'p-4 sm:p-6 lg:p-8' : ''}`}>{renderContent()}</main>
        </div>
    );
}

export default App;

