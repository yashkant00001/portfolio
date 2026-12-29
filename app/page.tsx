"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import MagneticCursor from "./MagneticCursor";
import ParticleWave from "./ParticleWave";
import CursorMusic from "./CursorMusic";

const github = "https://github.com/yashkant00001";
const linkedin = "https://www.linkedin.com/in/sharda-chandra-kiran-0b1187372";
const instagram = "https://www.instagram.com/thecineyash/";
const socialProfiles = [
  {id: "github", name: "GitHub", handle: "@yashkant00001", url: github},
  {id: "linkedin", name: "LinkedIn", handle: "Sharda Chandra Kiran", url: linkedin},
  {id: "instagram", name: "Instagram", handle: "@thecineyash", url: instagram},
] as const;
type SocialId = (typeof socialProfiles)[number]["id"];

function SocialIcon({ id }: { id: SocialId }) {
  if (id === "github") return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.32-3.79-1.32-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1.01 1.71 2.63 1.22 3.27.93.1-.72.4-1.22.72-1.5-2.5-.29-5.12-1.25-5.12-5.56 0-1.23.44-2.24 1.16-3.03-.12-.29-.5-1.44.11-3 0 0 .95-.31 3.09 1.16a10.75 10.75 0 0 1 5.63 0c2.14-1.47 3.08-1.16 3.08-1.16.62 1.56.23 2.71.12 3 .72.79 1.15 1.8 1.15 3.03 0 4.32-2.63 5.27-5.14 5.55.41.35.77 1.04.77 2.09v2.79c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z"/>
    </svg>
  );
  if (id === "linkedin") return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2ZM8 18.75H5V9.5h3v9.25ZM6.5 8.25A1.75 1.75 0 1 1 6.5 4.75a1.75 1.75 0 0 1 0 3.5Zm12.5 10.5h-3V14.1c0-1.1-.04-2.53-1.55-2.53-1.56 0-1.8 1.22-1.8 2.45v4.73h-3V9.5h2.88v1.26h.04a3.16 3.16 0 0 1 2.84-1.56c3.04 0 3.59 2 3.59 4.6v4.95Z"/>
    </svg>
  );
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
      <rect x="2.25" y="2.25" width="19.5" height="19.5" rx="5.5"/>
      <circle cx="12" cy="12" r="4.25"/>
      <circle cx="18" cy="6" r="1.15" fill="currentColor" stroke="none"/>
    </svg>
  );
}

function SocialLinks({ variant }: { variant: "compact" | "cards" }) {
  return <div className={"social-links social-" + variant} aria-label="Social profiles">
    {socialProfiles.map(profile => (
      <a key={profile.id} href={profile.url} target="_blank" rel="noreferrer" className="social-link" aria-label={"Visit " + profile.name + " profile"} title={profile.name}>
        <span className="social-glyph"><SocialIcon id={profile.id}/></span>
        {variant === "cards" && <span className="social-label"><span className="social-name"><span className="social-prefix">~/</span>{profile.name}</span><span className="social-handle">{profile.handle}</span></span>}
      </a>
    ))}
  </div>;
}

const repo = "https://github.com/yashkant00001/Vibecode-backend";
const links = [
  ["about", "About"], ["work", "Projects"], ["learning", "Skills"],
  ["experience", "Experience"], ["contact", "Contact"],
] as const;

type Entry = { command: string; output: string[] };
const initialEntries: Entry[] = [
  {command: "whoami", output: ["Sharda Chandra Kiran", "Computer Science student"]},
  {command: "cat focus.txt", output: ["Software engineering", "Backend development", "Artificial intelligence & ML"]},
];

const profileText = "SHARDA CHANDRA KIRAN\nDeveloper Profile\n\nCAREER FOCUS\nSoftware engineering, backend development, and AI/ML.\n\nEDUCATION\nB.Tech, Computer Science and Engineering — Central University of Jharkhand\nBSc, Computer Science and Data Analytics — IIT Patna\n\nPROJECT EXPERIENCE\nVibeCode — Team project; backend developer role, focused on Next.js API routes and server actions.\nRepository: " + repo + "\n\nEXPERIENCE\nDeloitte Cyber Job Simulation (Forage) — Cybersecurity analysis and web activity logs.\n\nCURRENT LEARNING\nPython, data structures and algorithms, backend development, and AI/ML foundations.\n\nGITHUB\n" + github + "\n\nLINKEDIN\n" + linkedin + "\n\nINSTAGRAM\n" + instagram + "\n";

function downloadProfile() {
  const url = URL.createObjectURL(new Blob([profileText], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = "Sharda_Chandra_Kiran_Profile.txt";
  a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Terminal() {
  const [entries, setEntries] = useState<Entry[]>(initialEntries);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const scroll = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [entries]);

  function execute(raw: string) {
    const value = raw.trim();
    const cmd = value.toLowerCase().replace(/^cat\s+/, "").replace(/\.(txt|md)$/, "");
    if (!value) return;
    setInput(""); setHistory(h => [...h, value]); setHistoryIndex(-1);
    if (cmd === "clear") { setEntries([]); return; }
    let output: string[];
    switch (cmd) {
      case "help": case "ls": output = ["Available commands:", "about · projects · skills · education", "experience · contact · socials · clear", "github · linkedin · instagram", "Tip: use ↑ and ↓ to revisit commands."]; break;
      case "whoami": case "about": output = ["Sharda Chandra Kiran", "Computer Science student pursuing software engineering and AI/ML."]; break;
      case "focus": case "skills": output = ["Learning: Python, DSA, AI/ML foundations", "Project experience: Next.js API routes and server actions"]; break;
      case "work": case "projects": output = ["VibeCode — team project", "Role: Backend developer", "See the Projects section for scope and repository."]; break;
      case "education": output = ["B.Tech CSE — Central University of Jharkhand", "BSc CSDA — IIT Patna"]; break;
      case "experience": output = ["Deloitte Cyber Job Simulation — Forage", "Cybersecurity analysis and web activity logs."]; break;
      case "contact": case "socials": output = ["GitHub", github, "LinkedIn", linkedin, "Instagram", instagram]; break;
      case "github": output = ["GitHub", github]; break;
      case "linkedin": output = ["LinkedIn", linkedin]; break;
      case "instagram": output = ["Instagram", instagram]; break;
      default: output = ['Command not found: ' + value, 'Type "help" for available commands.'];
    }
    setEntries(items => [...items.slice(-39), {command:value, output}]);
  }

  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); execute(input); }

  return (
    <div className="terminal-wrap">
      <div className="terminal-glow" aria-hidden="true"/>
      <section className="terminal" aria-label="Interactive portfolio terminal">
        <div className="terminal-title">
          <div className="window-dots" aria-hidden="true"><i/><i/><i/></div>
          <span>portfolio — zsh</span>
          <span className="term-version">interactive</span>
        </div>
        <div className="terminal-body">
          <div className="terminal-output max-w-full" ref={scroll} role="log" aria-live="polite" aria-relevant="additions">
            {entries.map((entry, i) => (
              <div className="terminal-entry" key={i}>
                <div className="command"><span className="prompt">~ $</span> {entry.command}</div>
                {entry.output.map((line,j)=> {
                  const profile = socialProfiles.find(p=>p.url===line);
                  return <p key={j} className="output-line">{profile ? <a className="terminal-profile-link" href={profile.url} target="_blank" rel="noreferrer">{line}</a> : line}</p>;
                })}
              </div>
            ))}
          </div>
          <form onSubmit={submit} className="terminal-form">
            <label className="prompt" htmlFor="command">~ $</label>
            <input id="command" ref={field} autoComplete="off" spellCheck={false} value={input}
              onChange={e=>setInput(e.target.value)} placeholder="type a command..."
              aria-label="Terminal command"
              onKeyDown={e=>{
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  const index = historyIndex < 0 ? history.length-1 : Math.max(0, historyIndex-1);
                  if (index >= 0) { setHistoryIndex(index); setInput(history[index]); }
                } else if(e.key === "ArrowDown") {
                  e.preventDefault();
                  const idx = historyIndex+1;
                  if(historyIndex>=0 && idx<history.length){setHistoryIndex(idx);setInput(history[idx]);}else{setHistoryIndex(-1);setInput("");}
                }
              }}/>
            <button type="submit" className="enter-key">enter ↵</button>
          </form>
          <div className="terminal-commands" aria-label="Suggested commands">
            {["help","projects","skills","socials","clear"].map(c => <button key={c} onClick={()=>{execute(c);field.current?.focus();}}>{c}</button>)}
          </div>
        </div>
      </section>
      <div className="terminal-caption"><span className="live-dash"/> Explore the portfolio by typing commands.</div>
    </div>
  );
}

const SectionHeading = ({path, title, description}: {path:string;title:string;description?:string}) => (
  <div className="section-heading">
    <div className="section-path"><span>~/</span>{path}</div>
    <h2>{title}<span>.</span></h2>
    {description && <p>{description}</p>}
  </div>
);

export default function Home() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selected, setSelected] = useState("about");
  const [motion, setMotion] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver((items)=>{
      items.forEach(item => { if (item.isIntersecting) { item.target.classList.add("revealed"); } });
    }, {threshold: 0.12});
    document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
    const sectionObserver = new IntersectionObserver((items)=>{
      for (const item of items) if (item.isIntersecting) setSelected(item.target.id);
    }, {rootMargin:"-24% 0px -52% 0px"});
    for (const [id] of links) {
      const section = document.getElementById(id);
      if(section) sectionObserver.observe(section);
    }
    return()=>{observer.disconnect();sectionObserver.disconnect();};
  }, []);

  async function copyGitHub() {
    try { await navigator.clipboard.writeText(github); setCopied(true); setTimeout(()=>setCopied(false), 2000); }
    catch { setCopied(false); }
  }

  return (
    <div className={motion ? "site" : "site pause-motion"}>
      <ParticleWave motion={motion}/>
      {motion && <MagneticCursor/>}
      <a className="skip" href="#main">Skip to content</a>
      <header className="navbar">
        <div className="nav-inner">
          <a className="brand" href="#top" aria-label="Sharda Chandra Kiran home"><span className="brand-symbol">&gt;_</span><span>sharda<span className="muted"> / </span>dev</span></a>
          <nav className={mobileMenu ? "nav-links open" : "nav-links"} aria-label="Main navigation">
            {links.map(([id,label])=><a key={id} href={"#"+id} className={selected===id?"active":""} onClick={()=>setMobileMenu(false)}>{label}</a>)}
          </nav>
          <div className="nav-actions">
            <CursorMusic/>
            <a className="nav-github" href={github} target="_blank" rel="noreferrer">GitHub</a>
            <button className="mobile-toggle" aria-label={mobileMenu?"Close navigation":"Open navigation"} aria-expanded={mobileMenu} onClick={()=>setMobileMenu(v=>!v)}>{mobileMenu?"×":"☰"}</button>
          </div>
        </div>
      </header>
      <main id="main">
        <section id="top" className="hero">
          <div className="hero-grid" aria-hidden="true"/>
          <div className="aurora aurora-one" aria-hidden="true"/><div className="aurora aurora-two" aria-hidden="true"/>
          <div className="hero-inner">
            <div className="hero-content min-w-0">
              <div className="intro-line animate-in"><span className="signal"/> COMPUTER SCIENCE STUDENT</div>
              <h1 className="animate-in delay-1">Sharda<br/>Chandra <span>Kiran<span className="hero-period">.</span></span></h1>
              <div className="hero-role animate-in delay-2"><span>&gt;</span> Software Engineering <span className="role-plus">+</span> AI/ML<span className="cursor" aria-hidden="true"/></div>
              <p className="hero-description animate-in delay-3">I’m building my foundations in computer science, contributing to backend projects, and exploring how intelligent systems can solve real problems.</p>
              <div className="hero-actions animate-in delay-4">
                <a href="#work" className="primary-btn">Explore my work</a>
                <SocialLinks variant="compact"/>
              </div>
              <div className="hero-meta animate-in delay-4"><span>CUJ</span><span className="meta-separator"/><span>IIT PATNA</span><span className="meta-separator"/><span>INDIA</span></div>
            </div>
            <div className="hero-terminal min-w-0 animate-in delay-3"><Terminal/></div>
          </div>
          <div className="hero-bottom"><span><span className="scroll-line"/> Scroll to discover</span><button onClick={()=>setMotion(v=>!v)} aria-pressed={!motion} className="motion-toggle">{motion?"Pause motion":"Enable motion"}</button></div>
        </section>
        <section id="about" className="section section-boundary">
          <div className="section-inner">
            <SectionHeading path="about" title="About me" description="A student with a builder’s mindset and a long-term focus on engineering."/>
            <div className="about-grid reveal">
              <article className="panel about-copy">
                <div className="file-label"><span className="file-icon">▤</span> about.md</div>
                <div className="panel-body">
                  <p className="lead">I’m Sharda Chandra Kiran, a computer science student interested in building useful software and understanding the systems behind it.</p>
                  <p>My focus is on backend development, problem solving, and developing the mathematical and programming foundations needed for AI and machine learning. I believe in learning through implementation, not just theory.</p>
                  <div className="inline-tags"><span>Software engineering</span><span>Backend</span><span>AI/ML</span></div>
                </div>
              </article>
              <div className="panel education">
                <div className="file-label"><span className="file-icon">▤</span> education.log</div>
                <div className="education-list">
                  <article className="education-item"><div className="degree-marker" aria-hidden="true">●</div><div><p className="subtle-label">BACHELOR OF TECHNOLOGY</p><h3>Computer Science &amp; Engineering</h3><p>Central University of Jharkhand</p></div></article>
                  <article className="education-item"><div className="degree-marker" aria-hidden="true">●</div><div><p className="subtle-label">BACHELOR OF SCIENCE</p><h3>Computer Science &amp; Data Analytics</h3><p>Indian Institute of Technology Patna</p></div></article>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="work" className="section section-boundary">
          <div className="section-inner">
            <SectionHeading path="projects" title="Selected work" description="Practical project experience and contributions."/>
            <article className="project-card panel reveal">
              <div className="project-info">
                <div className="project-type"><span className="project-indicator"/> TEAM PROJECT</div>
                <h3>VibeCode</h3>
                <p className="project-subtitle">AI-assisted coding playground</p>
                <p>Collaborative student project featuring an editor and AI-assisted coding workflows. My assigned role was backend development, focusing on API routes and server actions in Next.js.</p>
                <div className="inline-tags"><span>Next.js</span><span>Backend</span><span>API routes</span><span>Server actions</span></div>
                <a href={repo} target="_blank" rel="noreferrer" className="text-link">Backend repository</a>
              </div>
              <div className="project-visual" aria-label="VibeCode team project architecture illustration">
                <div className="visual-top"><span><i/> architecture.view</span><span>CONCEPTUAL</span></div>
                <div className="visual-grid">
                  <div className="arch-node"><strong>Editor UI</strong><small>Frontend</small></div>
                  <div className="arch-connector"><i/></div>
                  <div className="arch-node arch-active"><span>MY ROLE</span><strong>Backend</strong><small>API routes · server actions</small></div>
                  <div className="arch-connector"><i/></div>
                  <div className="arch-branches"><div className="arch-node"><strong>AI</strong><small>Integration</small></div><div className="arch-node"><strong>Data</strong><small>Database</small></div></div>
                </div>
              </div>
            </article>
            <div className="project-more reveal"><span>Explore my other repositories and code on GitHub.</span><a className="text-link" href={github+"?tab=repositories"} target="_blank" rel="noreferrer">All repositories</a></div>
          </div>
        </section>
        <section id="learning" className="section section-boundary">
          <div className="section-inner">
            <SectionHeading path="skills" title="Skills & learning" description="A transparent view of what I’ve worked with and what I’m developing."/>
            <div className="skills-grid reveal">
              <article className="skill-card panel"><div className="skill-top"><div className="skill-symbol">{"{ }"}</div><span className="skill-state applied">PROJECT EXPERIENCE</span></div><h3>Backend development</h3><p>Exploring API routes, server actions, and how frontend applications communicate with backend services.</p><div className="inline-tags"><span>Next.js</span><span>APIs</span><span>GitHub</span></div></article>
              <article className="skill-card panel"><div className="skill-top"><div className="skill-symbol"> &gt;_ </div><span className="skill-state learning">CURRENTLY LEARNING</span></div><h3>Programming &amp; DSA</h3><p>Strengthening Python fundamentals, problem-solving skills, and data structures and algorithms.</p><div className="inline-tags"><span>Python</span><span>DSA</span></div></article>
              <article className="skill-card panel"><div className="skill-top"><div className="skill-symbol">∑</div><span className="skill-state exploring">CAREER DIRECTION</span></div><h3>AI &amp; machine learning</h3><p>Building a foundation for machine learning through programming, mathematics, and data analytics.</p><div className="inline-tags"><span>AI/ML</span><span>Data analytics</span><span>Mathematics</span></div></article>
            </div>
          </div>
        </section>
        <section id="experience" className="section section-boundary">
          <div className="section-inner">
            <SectionHeading path="experience" title="Experience" description="Hands-on learning beyond the classroom."/>
            <article className="experience-card panel reveal">
              <div className="experience-icon shrink-0"><span>D</span><i/></div>
              <div className="experience-content min-w-0"><div className="subtle-label">FORAGE · VIRTUAL JOB SIMULATION</div><h3>Deloitte Cyber Job Simulation</h3><p>Explored cybersecurity problem-solving through access-control and web activity log analysis in a simulated workplace scenario.</p><div className="inline-tags"><span>Cybersecurity</span><span>Log analysis</span><span>Access control</span></div></div>
              <span className="experience-kind">SIMULATION <br/><span>2025</span></span>
            </article>
          </div>
        </section>
        <section id="contact" className="section contact-section">
          <div className="contact-grid-bg" aria-hidden="true"/>
          <div className="section-inner contact-inner reveal">
            <div className="section-path"><span>~/</span>contact</div>
            <h2>Let's build<br/>something <span>real.</span></h2>
            <p>I’m interested in software engineering, AI/ML, and opportunities to learn through real-world collaboration.</p>
            <SocialLinks variant="cards"/>
            <div className="contact-actions">
              <button className="secondary-btn" onClick={downloadProfile}>Download profile</button>
            </div>
            <div className="github-copy"><span>github.com/yashkant00001</span><button onClick={copyGitHub} aria-label="Copy GitHub profile URL">{copied?"Copied ✓":"Copy link"}</button></div>
          </div>
        </section>
      </main>
      <footer className="footer"><div><a className="footer-brand" href="#top"><span>&gt;_</span> Sharda Chandra Kiran</a><span>Built with Next.js, TypeScript &amp; Tailwind CSS.</span><a href="#top">Back to top</a></div></footer>
    </div>
  );
}
