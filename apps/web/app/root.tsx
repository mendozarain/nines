import { Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import { Toaster } from "~/components/ui/sonner";
import "./app.css";

const themeBootScript = `(function(){try{var q=new URLSearchParams(location.search).get("theme");var s=localStorage.getItem("nines-theme");var pref=(q==="light"||q==="dark")?q:s;var dark=pref==="dark"?true:pref==="light"?false:!window.matchMedia("(prefers-color-scheme: light)").matches;var mode=dark?"dark":"light";document.documentElement.setAttribute("data-theme",mode);document.documentElement.classList.toggle("dark",dark);}catch(e){}})();`;

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Nines</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <Toaster />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function HydrateFallback() {
  return (
    <div className="mx-auto max-w-[1320px] px-7 py-10">
      <div className="grid gap-3">
        {[100, 70, 45].map((width) => (
          <div key={width} className="flex gap-[3px]" style={{ width: `${width}%` }}>
            {Array.from({ length: 24 }).map((_, index) => (
              <i
                key={index}
                className="pixel-blink h-3 flex-1 rounded-[2px]"
                style={{ animationDelay: `${index * 0.04}s` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
