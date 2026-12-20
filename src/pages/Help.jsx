// Help & documentation (Nielsen heuristic 10): short, task-focused answers.
import { Link } from 'react-router-dom';
import { CircleHelp, Keyboard } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/UI';
import { ShortcutList } from '../components/AppLayout';

const FAQ = [
  { q: 'How do I add a vehicle?', a: 'Open Vehicles and press "Add vehicle". Fill in the make, model, year, registration number, fuel type and mileage, then press "Add vehicle".' },
  { q: 'How do I record a service?', a: 'Open Service records and press "Add service record". Tick "Also record this cost in Expenses" to update your expense report automatically.' },
  { q: 'What do the reminder colours mean?', a: 'Red "Overdue" means the due date has passed. Amber "Due soon" means it is due within 7 days. Blue "Upcoming" is later. Green "Completed" is done.' },
  { q: 'I deleted something by mistake. Can I get it back?', a: 'Yes — after deleting, press "Undo" in the message at the bottom of the screen within a few seconds.' },
  { q: 'Can the AI assistant diagnose my car?', a: 'No. It gives general information only and uses prepared answers in this prototype. Always consult a qualified mechanic for problems.' },
  { q: 'Where is my data stored?', a: 'Only in this browser (LocalStorage). Nothing is sent to a server. Clearing browser data or using "Reset demo data" in Settings removes your changes.' },
  { q: 'How can I make the text bigger or use dark mode?', a: 'Open Settings → Appearance. Choose a text size and turn on Dark mode. The moon/sun button in the top bar also switches the theme.' },
];

export default function Help() {
  const { isAdmin } = useApp();
  return (
    <>
      <PageHeader title="Help & keyboard shortcuts" icon={CircleHelp} description="Quick answers to common questions." />
      <div className="settings-grid">
        <section className="card" aria-labelledby="faq-title">
          <h2 id="faq-title" className="card-title">Frequently asked questions</h2>
          {/* Native <details> elements are keyboard and screen-reader accessible by default. */}
          <div className="faq">
            {FAQ.map((item) => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="card" aria-labelledby="keys-title">
          <h2 id="keys-title" className="card-title"><Keyboard size={20} aria-hidden="true" /> Keyboard shortcuts</h2>
          <p className="small muted">Press a key anywhere outside a text box. You can turn shortcuts off in <Link to="/settings">Settings</Link>.</p>
          <ShortcutList isAdmin={isAdmin} />
        </section>
      </div>
    </>
  );
}
