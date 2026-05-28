// splash-component.jsx — drop-in React component
// Mirrors the markup in splash.html. Pair with the global keyframes from README.md
// (or copy them into a CSS module / styled-components block).

import React from 'react';

export default function SplashScreen() {
  return (
    <div className="splash">
      <div className="wordmark">
        <span className="gym letter-G">G</span>
        <span className="gym letter-ym">ym</span>
        <span className="tracker letter-T">T</span>
        <span className="tracker letter-racker">racker</span>
      </div>
      <div className="footer">Developed by <b>Fefi</b></div>
    </div>
  );
}

// ─── Suggested wiring at the app root ───────────────────────────────────────
//
//   import SplashScreen from './SplashScreen';
//
//   function App() {
//     const [showSplash, setShowSplash] = useState(true);
//     useEffect(() => {
//       const t = setTimeout(() => setShowSplash(false), 3500);
//       return () => clearTimeout(t);
//     }, []);
//     return (<>
//       {showSplash && <SplashScreen />}
//       <MainShell />
//     </>);
//   }
//
// For a "ready-based" dismiss with a 1.8s minimum hold, gate setShowSplash on
// both (a) hydration complete and (b) at least 1.8s elapsed.
