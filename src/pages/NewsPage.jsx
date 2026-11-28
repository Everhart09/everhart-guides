import { PATCH } from '../data/patchNotes.js';
import { RELEASE, isBetaOver } from '../data/release.js';
import { useLatestHotfixDate } from '../lib/hotfixes.js';
import { Icon } from '../components/icons.jsx';
import PatchNotes from './PatchNotes.jsx';
import BetaNotes from './BetaNotes.jsx';
import Hotfixes from './Hotfixes.jsx';

/** Patch notes and (while the beta runs) the beta overview, on one page. */
export default function NewsPage({ tab = 'notes', nav }) {
  const launched = isBetaOver(); // the beta overview and beta wording go away once the beta has ended
  const showBeta = !launched;
  const current = showBeta && tab === 'beta' ? 'beta' : tab === 'hotfixes' ? 'hotfixes' : 'notes';
  // Notes posted before launch are the launch notes; since then Blizzard has posted hotfixes.
  const launchNotes = launched && PATCH.date <= RELEASE.at.slice(0, 10);
  const hotfix = useLatestHotfixDate();
  const nice = (d) => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-bg" />
        <img className="hero-logo" src="./brand/wow-forever-logo.png" alt="World of Warcraft: Forever" />
        <div className="hero-text">
          <div className="kicker">{!launched ? `Latest beta patch · ${PATCH.build}` : launchNotes ? `Launch patch notes · ${PATCH.build}${hotfix ? ` · latest hotfix ${nice(hotfix)}` : ''}` : `Latest patch · ${PATCH.build}`}</div>
          <h1>{launched ? 'WoW Forever Patch Notes' : 'WoW Forever News'}</h1>
          <p className="hero-desc">
            {launched
              ? launchNotes
                ? `Blizzard's patch notes for launch, posted by ${PATCH.author}, and every hotfix since. Filter by class or category, or search for a change.`
                : `Blizzard's official notes for the latest update, posted by ${PATCH.author}, and every hotfix since launch. Filter by class or category, or search for a change.`
              : `Blizzard's latest beta development notes, plus where the beta stands: level cap, open dungeons, known issues and the schedule to launch.`}
          </p>
          <div className="hero-meta">
            <a className="btn-ghost" href={PATCH.source} target="_blank" rel="noreferrer">
              Open the official forum post <Icon name="arrow" size={13} />
            </a>
          </div>
        </div>
      </header>

      <nav className="tabs">
        <button className={current === 'notes' ? 'active' : ''} onClick={() => nav.patch('notes')}>{launchNotes ? 'Launch notes' : 'Patch notes'}</button>
        <button className={current === 'hotfixes' ? 'active' : ''} onClick={() => nav.patch('hotfixes')}>Hotfixes</button>
        {showBeta && <button className={current === 'beta' ? 'active' : ''} onClick={() => nav.patch('beta')}>Beta overview</button>}
      </nav>

      {current === 'notes' && <PatchNotes nav={nav} embedded />}
      {current === 'hotfixes' && <Hotfixes nav={nav} />}
      {current === 'beta' && <BetaNotes nav={nav} embedded />}
    </div>
  );
}
