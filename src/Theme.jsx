import {createContext,useContext,useEffect,useState} from 'react';
import './Theme.css';

const KEY='reaction-arcade:theme:v1';
const ThemeContext=createContext({dark:false,toggle:()=>{}});
const system=()=>window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
function saved(){try{const value=localStorage.getItem(KEY);return value==='dark'||value==='light'?value:null}catch{return null}}
export function ThemeProvider({children}){
 const [preference,setPreference]=useState(saved);
 const [systemDark,setSystemDark]=useState(system);
 const dark=preference?preference==='dark':systemDark;
 useEffect(()=>{
  const media=window.matchMedia?.('(prefers-color-scheme: dark)');
  if(!media)return;
  const change=e=>setSystemDark(e.matches);
  media.addEventListener?.('change',change);
  return()=>media.removeEventListener?.('change',change);
 },[]);
 useEffect(()=>{
  document.documentElement.dataset.theme=dark?'dark':'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#141426':'#6253f6');
 },[dark]);
 useEffect(()=>{
  function sync(e){if(e.key===KEY||e.key===null)setPreference(saved())}
  window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);
 },[]);
 function toggle(){const value=dark?'light':'dark';setPreference(value);try{localStorage.setItem(KEY,value)}catch{}}
 return <ThemeContext.Provider value={{dark,toggle}}>{children}</ThemeContext.Provider>
}
export function ThemeToggle(){
 const {dark,toggle}=useContext(ThemeContext);
 return <button type="button" className="ra-theme-toggle" aria-label="Dark mode" aria-pressed={dark} title={dark?'Switch to light mode':'Switch to dark mode'} onClick={toggle}><i className={dark?'bi bi-sun-fill':'bi bi-moon-stars-fill'} aria-hidden="true"/><span>{dark?'Light':'Dark'}</span></button>
}
