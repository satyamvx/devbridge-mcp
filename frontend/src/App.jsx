import { useMemo, useState } from 'react';
import { Activity, ArrowUpRight, BookOpen, Bot, Check, ChevronDown, CircleHelp, Code2, Command, ExternalLink, FileCode2, Github, GitBranch, Search, ShieldCheck, Sparkles, Terminal, Workflow, Zap, CircleDot, AlertCircle, Menu, X } from 'lucide-react';

const tools = [
  { icon: Github, name: 'get_repository', description: 'Get repository metadata, branch, visibility, and links.', tag: 'REPOSITORY' },
  { icon: FileCode2, name: 'list_repository_files', description: 'Explore the file and folder structure of a repository.', tag: 'FILES' },
  { icon: Search, name: 'search_repository_code', description: 'Find matching code across a repository.', tag: 'SEARCH' },
  { icon: CircleDot, name: 'list_repository_issues', description: 'Review open issues and their status.', tag: 'ISSUES' },
];
const examples = [
  { title: 'Inspect a repository', prompt: 'Get the repository details for facebook/react', icon: Github },
  { title: 'Explore the codebase', prompt: 'List the files in vercel/next.js', icon: FileCode2 },
  { title: 'Find code patterns', prompt: 'Search for useState in facebook/react', icon: Search },
  { title: 'Review open issues', prompt: 'List open issues in microsoft/vscode', icon: CircleDot },
];

export default function App() {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('Overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState('');
  const [repo, setRepo] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('summary');
  const apiBase = 'https://api.github.com';

  const parsed = useMemo(() => {
    const m = query.trim().match(/(?:https?:\/\/github\.com\/)?([\w.-]+)\/([\w.-]+)/);
    return m ? { owner: m[1], name: m[2].replace(/\.git$/, '') } : null;
  }, [query]);

  async function runSearch(text = query) {
    const m = text.trim().match(/(?:https?:\/\/github\.com\/)?([\w.-]+)\/([\w.-]+)/);
    if (!m) { setError('Enter a repository as owner/name, for example vercel/next.js'); return; }
    const owner = m[1], name = m[2].replace(/\.git$/, '');
    setQuery(owner + '/' + name); setRepo(owner + '/' + name); setSubmitted(owner + '/' + name);
    setLoading(true); setError(''); setResult(null); setActive('Explorer');
    try {
      const [r, issues, contents] = await Promise.all([
        fetch(apiBase + '/repos/' + owner + '/' + name),
        fetch(apiBase + '/repos/' + owner + '/' + name + '/issues?state=open&per_page=5'),
        fetch(apiBase + '/repos/' + owner + '/' + name + '/contents'),
      ]);
      if (!r.ok) throw new Error(r.status === 404 ? 'Repository not found or not public.' : 'GitHub API returned ' + r.status + '. Try again in a moment.');
      const [data, issueData, fileData] = await Promise.all([r.json(), issues.ok ? issues.json() : [], contents.ok ? contents.json() : []]);
      setResult({ ...data, issues: Array.isArray(issueData) ? issueData.filter(x => !x.pull_request) : [], files: Array.isArray(fileData) ? fileData : [] });
      setTab('summary');
    } catch (e) { setError(e.message || 'Could not load repository.'); }
    finally { setLoading(false); }
  }

  const nav = [
    { label: 'WORKSPACE', items: [{ name: 'Overview', icon: Workflow }, { name: 'Explorer', icon: Github }] },
    { label: 'DEVELOPER TOOLS', items: [{ name: 'MCP Tools', icon: Terminal }, { name: 'Documentation', icon: BookOpen }] },
  ];

  return <div className="app-shell">
    <aside className={'sidebar ' + (menuOpen ? 'mobile-open' : '')}>
      <div className="brand"><div className="brand-mark"><Workflow size={20}/></div><div><b>devbridge<span>.</span></b><small>MCP WORKSPACE</small></div><button className="close-menu" onClick={() => setMenuOpen(false)}><X size={18}/></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">D</div><div className="workspace-name"><b>Developer workspace</b><small>Personal project</small></div><ChevronDown size={15}/></div>
      {nav.map(group => <div className="nav-group" key={group.label}><div className="nav-label">{group.label}</div>{group.items.map(item => <button key={item.name} className={'nav-item ' + (active === item.name ? 'selected' : '')} onClick={() => {setActive(item.name);setMenuOpen(false);}}><item.icon size={17}/><span>{item.name}</span>{item.name === 'MCP Tools' && <span className="nav-count">4</span>}</button>)}</div>)}
      <div className="sidebar-bottom"><div className="connection-card"><div className="connection-title"><span className="status-dot"/><b>Service endpoint</b></div><p>Remote MCP service</p><a href="https://devbridge-mcp-ql86.onrender.com" target="_blank" rel="noreferrer">Open service <ArrowUpRight size={13}/></a></div><div className="profile"><div className="profile-avatar">SK</div><div><b>Satyam Kumar</b><small>Project owner</small></div><ChevronDown size={15}/></div></div>
    </aside>
    {menuOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)}/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu size={20}/></button><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><b>{active}</b></div><div className="top-actions"><span className="live-status"><span className="status-dot"/> MCP server configured</span><a className="icon-button" href="https://github.com/satyamvx/devbridge-mcp" target="_blank" rel="noreferrer" title="GitHub repository"><Github size={18}/></a><button className="help-button" title="About DevBridge"><CircleHelp size={18}/></button></div></header>
      <div className="page-content">
        {active === 'MCP Tools' ? <><div className="eyebrow"><Terminal size={14}/> TOOL CATALOG</div><h1>MCP tools</h1><p className="page-subtitle">Four focused tools that let an AI client work with GitHub repositories.</p><div className="tools-grid">{tools.map((t,i)=><div className="tool-card" key={t.name}><div className="tool-card-top"><div className="tool-icon"><t.icon size={19}/></div><span className="tool-tag">{t.tag}</span></div><h3>{t.name}</h3><p>{t.description}</p><div className="tool-footer"><span><Check size={14}/> Defined in server</span><span>0{i+1}</span></div></div>)}</div><div className="info-banner"><Sparkles size={18}/><div><b>What is MCP?</b><p>Model Context Protocol is a standard that lets AI applications call tools exposed by a server. DevBridge makes GitHub repository information available through these tool definitions.</p></div></div></> :
        active === 'Documentation' ? <><div className="eyebrow"><BookOpen size={14}/> GETTING STARTED</div><h1>Documentation</h1><p className="page-subtitle">A quick guide to the DevBridge MCP workspace.</p><div className="doc-card"><h3>1. Explore a public repository</h3><p>Open Explorer and enter a GitHub repository in owner/name format. The preview loads public repository details, top-level files, and recent open issues.</p><h3>2. Connect an MCP client</h3><p>Configure your MCP-compatible AI client to use the remote endpoint:</p><code>https://devbridge-mcp-ql86.onrender.com/api/mcp</code><h3>3. Available server tools</h3><ul>{tools.map(t=><li key={t.name}><code>{t.name}</code> — {t.description}</li>)}</ul><p className="muted-note">The browser preview uses GitHub's public REST API. It is a frontend demonstration; MCP client calls are made by an MCP-compatible client.</p></div></> :
        <><div className="eyebrow"><span className="eyebrow-dot"/> DEVELOPER WORKSPACE <span className="eyebrow-line"/></div><div className="hero-row"><div><h1>{active === 'Explorer' ? 'Repository explorer' : 'Build with GitHub, faster.'}</h1><p className="page-subtitle">{active === 'Explorer' ? 'Inspect repository metadata, files, and open issues in one place.' : 'A clear workspace for exploring GitHub through DevBridge MCP.'}</p></div><div className="hero-badge"><Sparkles size={14}/> MCP POWERED PROJECT</div></div>
        <section className="search-panel"><div className="search-copy"><div className="search-icon"><Search size={19}/></div><div><h2>Explore a repository</h2><p>Enter a public GitHub repository to inspect its structure.</p></div></div><form className="search-form" onSubmit={e=>{e.preventDefault();runSearch();}}><Github size={18}/><input aria-label="GitHub repository" placeholder="owner/repository  (e.g. vercel/next.js)" value={query} onChange={e=>setQuery(e.target.value)}/><button type="submit" disabled={loading}>{loading ? <span className="spinner"/> : <>Explore <ArrowUpRight size={15}/></>}</button></form>{error && <div className="error-message"><AlertCircle size={15}/>{error}</div>}<div className="search-hint"><span>TRY AN EXAMPLE</span>{['facebook/react','vercel/next.js','microsoft/vscode'].map(x=><button key={x} onClick={()=>{setQuery(x);runSearch(x);}}>{x}</button>)}</div></section>
        {result ? <section className="results-section"><div className="results-heading"><div><div className="eyebrow">REPOSITORY RESULTS</div><h2>{result.full_name}</h2></div><a href={result.html_url} target="_blank" rel="noreferrer" className="outline-link">View on GitHub <ExternalLink size={14}/></a></div><p className="repo-description">{result.description || 'No description provided.'}</p><div className="stats-grid"><div className="stat-card"><span>Stars</span><b>★ {result.stargazers_count.toLocaleString()}</b></div><div className="stat-card"><span>Forks</span><b>{result.forks_count.toLocaleString()}</b></div><div className="stat-card"><span>Open issues</span><b>{result.open_issues_count.toLocaleString()}</b></div><div className="stat-card"><span>Default branch</span><b><GitBranch size={15}/>{result.default_branch}</b></div></div><div className="result-tabs"><button className={tab==='summary'?'active':''} onClick={()=>setTab('summary')}>Files <span>{result.files.length}</span></button><button className={tab==='issues'?'active':''} onClick={()=>setTab('issues')}>Open issues <span>{result.issues.length}</span></button><button className={tab==='about'?'active':''} onClick={()=>setTab('about')}>About</button></div><div className="result-list">{tab==='summary' ? result.files.map(f=><a className="file-row" key={f.path} href={f.html_url} target="_blank" rel="noreferrer"><span className="file-symbol">{f.type==='dir'?<BookOpen size={16}/>:<FileCode2 size={16}/>}</span><span>{f.name}</span><span className="file-type">{f.type==='dir'?'Folder':'File'}</span><ArrowUpRight size={14}/></a>) : tab==='issues' ? (result.issues.length ? result.issues.map(i=><a className="file-row" key={i.id} href={i.html_url} target="_blank" rel="noreferrer"><span className="file-symbol"><CircleDot size={16}/></span><span>{i.title}</span><span className="file-type">#{i.number}</span><ArrowUpRight size={14}/></a>) : <div className="empty-state">No open issues found in the first page.</div>) : <div className="about-grid"><div><span>Language</span><b>{result.language || 'Not specified'}</b></div><div><span>Visibility</span><b>{result.private?'Private':'Public'}</b></div><div><span>Created</span><b>{new Date(result.created_at).toLocaleDateString()}</b></div><div><span>Last updated</span><b>{new Date(result.updated_at).toLocaleDateString()}</b></div></div>}</div></section> :
        <><div className="section-heading"><div><h2>What you can do</h2><p>Explore the core capabilities of your MCP server.</p></div><button className="text-link" onClick={()=>setActive('MCP Tools')}>View all tools <ArrowUpRight size={14}/></button></div><div className="tools-grid">{tools.map((t,i)=><button className="tool-card tool-clickable" key={t.name} onClick={()=>setActive('MCP Tools')}><div className="tool-card-top"><div className="tool-icon"><t.icon size={19}/></div><span className="tool-tag">{t.tag}</span></div><h3>{t.name}</h3><p>{t.description}</p><div className="tool-footer"><span><Check size={14}/> Tool available in server</span><ArrowUpRight size={15}/></div></button>)}</div><div className="section-heading examples-heading"><div><h2>Try an example</h2><p>Choose a repository to preview what the workspace can show.</p></div></div><div className="examples-grid">{examples.map((ex,i)=><button key={ex.title} className="example-card" onClick={()=>{setQuery(ex.prompt.match(/[\w.-]+\/[\w.-]+/)?.[0] || 'facebook/react');runSearch(ex.prompt);}}><div className="example-icon"><ex.icon size={17}/></div><div><b>{ex.title}</b><p>{ex.prompt}</p></div><ArrowUpRight size={15} className="example-arrow"/></button>)}</div><div className="bottom-grid"><div className="info-banner"><div className="banner-icon purple"><Bot size={19}/></div><div><b>Designed for AI assistants</b><p>Expose repository context as tools an MCP-compatible client can call.</p><a href="https://modelcontextprotocol.io/" target="_blank" rel="noreferrer">Learn about MCP <ArrowUpRight size={13}/></a></div></div><div className="service-card"><div className="service-card-head"><div className="service-icon"><Activity size={18}/></div><span className="status-pill"><span className="status-dot"/> Endpoint configured</span></div><h3>Remote MCP endpoint</h3><p>Hosted service on Render</p><code>devbridge-mcp-ql86.onrender.com/api/mcp</code><a href="https://devbridge-mcp-ql86.onrender.com" target="_blank" rel="noreferrer" className="service-link">Open service <ArrowUpRight size={14}/></a></div></div></>}
        <footer className="footer"><span>© 2026 DevBridge MCP</span><span><ShieldCheck size={14}/> Built for developers</span><a href="https://github.com/satyamvx/devbridge-mcp" target="_blank" rel="noreferrer">Source code <ArrowUpRight size={13}/></a></footer>
      </div>
    </main>
  </div>;
}