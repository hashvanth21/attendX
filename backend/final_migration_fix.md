# MISSION: COMPREHENSIVE NEXT.JS ERP LAYOUT & ROUTING RECOVERY
**CRITICAL CONTEXT:** The previous HTML/JS/Tailwind stack was migrated to Next.js App Router, resulting in a severe layout collapse, CSS purging, and static routing behavior. DO NOT apply superficial CSS fixes. You must fix the core React/Next.js architectural constraints. Execute the following steps exactly as written.

## Phase 1: Tailwind CSS Re-Linking (Fix the "Purge" Collapse)
The UI is collapsed because Tailwind is not compiling the classes used in the components.
1. **Locate `tailwind.config.js` or `tailwind.config.mjs`.**
2. **Rewrite the `content` array** to strictly include all possible Next.js paths. It MUST look exactly like this:
   ```javascript
   content: [
     "./app/**/*.{js,ts,jsx,tsx,mdx}",
     "./components/**/*.{js,ts,jsx,tsx,mdx}",
     "./src/**/*.{js,ts,jsx,tsx,mdx}",
     "./pages/**/*.{js,ts,jsx,tsx,mdx}"
   ],

   Locate app/globals.css. Ensure the Tailwind directives (@tailwind base; @tailwind components; @tailwind utilities;) are at the absolute top of the file, with NO conflicting CSS reset layers above them.

Phase 2: Root Layout & Hydration Guard (Fix the FOUC & Structural Breakout)
The layout is breaking because the server-rendered HTML is fighting the client-side JavaScript.

Open app/layout.js (or .tsx).

Force Client Rendering & Hydration Safety: Inject the 'use client'; directive at the top.

Implement a mounting state: Prevent the server from rendering the complex ERP shell before the browser is ready.

Add: const [mounted, setMounted] = useState(false);

Add: useEffect(() => setMounted(true), []);

Add a guard: if (!mounted) return <html lang="en"><body></body></html>;

Purge Nested Tags: Ensure the return statement contains exactly ONE <html> and ONE <body> tag. Remove any nested <body>, <main>, or <head> tags that were accidentally carried over from the legacy HTML files.

Phase 3: Dynamic SPA Routing (Fix the "Static" Bug)
The ERP feels static because legacy HTML <a> tags are causing full-page reloads, wiping out the layout state.

Scan all Navigation and Sidebar components.

Replace ALL <a href="..."> tags with Next.js <Link href="..."> components imported from next/link.

Implement Active States: Use const pathname = usePathname(); (imported from next/navigation) to dynamically apply Tailwind classes. Example: className={pathname === '/dashboard' ? 'bg-blue-500 text-white' : 'text-gray-500'}.

Ensure every file using usePathname has 'use client'; at the top.

Phase 4: DOM Hierarchy Audit (Fix React DOM Errors)
Next.js strictly enforces valid HTML. Invalid nesting breaks the hydration tree.

Scan all component files for the following illegal React structures and fix them:

<a> tags nested inside other <a> tags or <Link> components.

<div> blocks nested inside <p> tags.

<tr> or <td> tags that are NOT wrapped in a <tbody> or <thead> inside a <table>.

<button> tags nested inside other <button> tags.

CONFIRMATION: Once completed, output a summary confirming that the Tailwind content paths, the layout hydration guard, the <Link> component swaps, and the DOM structure audit are fully complete.