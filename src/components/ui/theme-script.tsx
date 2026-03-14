// Static theme detection script — runs before paint to prevent flash of wrong theme.
// Uses a hardcoded string literal with zero user input — safe from XSS.

const SAFE_THEME_DETECTION = `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme:dark)").matches)){document.documentElement.classList.remove("light");document.documentElement.classList.add("dark")}}catch(e){}})()`;

export function ThemeScript() {
  // eslint-disable-next-line react/no-danger
  return <script dangerouslySetInnerHTML={{ __html: SAFE_THEME_DETECTION }} />;
}
