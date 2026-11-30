import React, { useEffect, useMemo, useState } from 'react';
import {
  Search, Plus, MapPin, MessageCircle, X,
  ArrowUpRight, ShieldCheck, LogOut, User
} from 'lucide-react';
import { supabase } from './lib/supabase';

const cats = [
  ['All', '✳'],
  ['Books', '📚'],
  ['Gadgets', '🔌'],
  ['Accommodation', '🏠'],
  ['Food', '🍲'],
  ['Services', '🛠']
];

const naira = n => '₦' + Number(n || 0).toLocaleString('en-NG');

const emoji = {
  Books: '📚',
  Gadgets: '🔌',
  Accommodation: '🏡',
  Food: '🍛',
  Services: '🛠️'
};

export default function App() {
  const [items, setItems] = useState([]);
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [chosen, setChosen] = useState(null);
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [form, setForm] = useState({
    title: '',
    category: 'Books',
    price: '',
    place: 'ABU Samaru',
    phone: '',
    desc: ''
  });

  async function loadListings() {
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setItems(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
      }
    );

    loadListings();

    return () => listener.subscription.unsubscribe();
  }, []);

  const shown = useMemo(() =>
    items.filter(x =>
      (cat === 'All' || x.category === cat) &&
      `${x.title} ${x.category} ${x.location}`
        .toLowerCase()
        .includes(q.toLowerCase())
    ), [items, cat, q]);

  async function authenticate(e) {
    e.preventDefault();
    setMessage('');

    if (authMode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email: authForm.email,
        password: authForm.password,
        options: {
          data: { full_name: authForm.name }
        }
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      if (data.session) {
        setUser(data.session.user);
        setAuthOpen(false);
        setMessage('Account created successfully!');
      } else {
        setMessage('Registration successful. Check your email to confirm your account, then log in.');
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: authForm.email,
        password: authForm.password
      });

      if (error) {
        setMessage(error.message);
        return;
      }

      setUser(data.user);
      setAuthOpen(false);
      setMessage('');
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
    setMessage('You have signed out.');
  }

  async function publish(e) {
    e.preventDefault();

    if (!user) {
      setFormOpen(false);
      setAuthOpen(true);
      setMessage('Please log in before publishing a listing.');
      return;
    }

    setMessage('');

    const { error } = await supabase.from('listings').insert({
      seller_id: user.id,
      title: form.title,
      category: form.category,
      price: Number(form.price),
      location: form.place,
      whatsapp: form.phone,
      description: form.desc,
      status: 'active'
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setFormOpen(false);
    setForm({
      title: '',
      category: 'Books',
      price: '',
      place: 'ABU Samaru',
      phone: '',
      desc: ''
    });

    await loadListings();
    setMessage('Your listing has been published!');
  }

  return (
    <div className="shell">
      <header>
        <a className="logo" href="#">
          <b>C</b>
          <span>
            campus<strong>plug</strong>
            <small>YOUR CAMPUS. YOUR MARKETPLACE.</small>
          </span>
        </a>

        <nav>
          <a href="#market">Explore</a>
          <a href="#steps">How it works</a>

          {user ? (
            <button onClick={logout} className="post">
              <LogOut size={17}/> Sign out
            </button>
          ) : (
            <button
              onClick={() => {
                setAuthMode('signup');
                setAuthOpen(true);
              }}
              className="post"
            >
              <User size={17}/> Student account
            </button>
          )}

          <button onClick={() => setFormOpen(true)} className="post">
            <Plus size={17}/> Post a listing
          </button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div>
            <div className="eyebrow">✳ BUILT FOR STUDENT LIFE</div>
            <h1>Your campus.<br/><em>Your marketplace.</em></h1>
            <p>
              Find what you need. Sell what you don't.
              Discover student services and campus deals — all in one place.
            </p>

            <div className="actions">
              <a className="primary" href="#market">
                Explore marketplace <ArrowUpRight size={17}/>
              </a>
              <button className="plain" onClick={() => setFormOpen(true)}>
                Start selling →
              </button>
            </div>

            <div className="location">
              <MapPin size={15}/>
              Starting at ABU, Zaria · More campuses coming soon
            </div>
          </div>

          <div className="hero-visual">
            <div className="orb"></div>
            <div className="bubble b1">📚 <span><b>Books & notes</b><small>Study smarter</small></span></div>
            <div className="bubble b2">🍲 <span><b>Food & treats</b><small>Good food, close by</small></span></div>
            <div className="bubble b3">🏡 <span><b>Student living</b><small>Find your space</small></span></div>
            <div className="seal">
              <b>CP</b><strong>CampusPlug</strong><small>Everything campus.</small>
            </div>
          </div>
        </section>

        <section className="market" id="market">
          <div className="heading">
            <div>
              <div className="eyebrow">THE STUDENT MARKET</div>
              <h2>Find your next <em>good thing.</em></h2>
            </div>
            <small>{items.length} listings</small>
          </div>

          <div className="search">
            <Search size={19}/>
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search books, food, accommodation..."
            />
          </div>

          <div className="cats">
            {cats.map(([name, icon]) => (
              <button
                key={name}
                className={cat === name ? 'chosen' : ''}
                onClick={() => setCat(name)}
              >
                {icon} {name}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="empty">Loading campus listings...</p>
          ) : (
            <div className="grid">
              {shown.map(x => (
                <article
                  className="card"
                  key={x.id}
                  onClick={() => setChosen(x)}
                >
                  <div className="picture">
                    <span>{emoji[x.category] || '🛍️'}</span>
                    <small>{x.category}</small>
                  </div>

                  <div className="cardbody">
                    <b>{x.title}</b>
                    <strong>{naira(x.price)}</strong>
                    <small>
                      <MapPin size={13}/>{x.location}
                    </small>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && !shown.length && (
            <p className="empty">
              No listings found. Be the first to post one!
            </p>
          )}

          <div className="notice">
            <ShieldCheck size={18}/>
            <span>
              <b>Shop smart and stay safe.</b>
              Meet in public, inspect items and never share your PIN or OTP.
            </span>
          </div>
        </section>

        <section className="steps" id="steps">
          <div className="eyebrow">SIMPLE BY DESIGN</div>
          <h2>Campus trading, <em>made easier.</em></h2>

          <div className="stepgrid">
            <div>
              <i>01</i>
              <b>Find what you need</b>
              <p>Search listings from students and campus vendors.</p>
            </div>
            <div>
              <i>02</i>
              <b>Talk to the seller</b>
              <p>Ask questions and agree on a safe public meeting point.</p>
            </div>
            <div>
              <i>03</i>
              <b>Make it happen</b>
              <p>Inspect the item or confirm the service before payment.</p>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <a className="logo" href="#">
          <b>C</b>
          <span>
            campus<strong>plug</strong>
            <small>YOUR CAMPUS. YOUR MARKETPLACE.</small>
          </span>
        </a>
        <small>
          Made for campus life in Nigeria. © {new Date().getFullYear()} CampusPlug.
        </small>
      </footer>

      {message && (
        <div className="notice">
          <span>{message}</span>
          <button onClick={() => setMessage('')}><X size={16}/></button>
        </div>
      )}

      {authOpen && (
        <div className="shade" onClick={() => setAuthOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setAuthOpen(false)}>
              <X/>
            </button>

            <div className="eyebrow">WELCOME TO CAMPUSPLUG</div>
            <h2>
              {authMode === 'signup' ? 'Create your account.' : 'Welcome back.'}
            </h2>

            <form onSubmit={authenticate}>
              {authMode === 'signup' && (
                <label>
                  Full name
                  <input
                    required
                    value={authForm.name}
                    onChange={e => setAuthForm({...authForm, name: e.target.value})}
                    placeholder="Your full name"
                  />
                </label>
              )}

              <label>
                Email address
                <input
                  required
                  type="email"
                  value={authForm.email}
                  onChange={e => setAuthForm({...authForm, email: e.target.value})}
                  placeholder="you@example.com"
                />
              </label>

              <label>
                Password
                <input
                  required
                  type="password"
                  minLength="6"
                  value={authForm.password}
                  onChange={e => setAuthForm({...authForm, password: e.target.value})}
                  placeholder="At least 6 characters"
                />
              </label>

              <button className="submit">
                {authMode === 'signup' ? 'Create account' : 'Log in'}
                <ArrowUpRight size={17}/>
              </button>
            </form>

            <p>
              {authMode === 'signup'
                ? 'Already registered?'
                : 'New to CampusPlug?'}
              <button
                className="plain"
                onClick={() => {
                  setAuthMode(authMode === 'signup' ? 'login' : 'signup');
                  setMessage('');
                }}
              >
                {authMode === 'signup' ? 'Log in' : 'Create an account'}
              </button>
            </p>
          </div>
        </div>
      )}

      {formOpen && (
        <div className="shade" onClick={() => setFormOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setFormOpen(false)}>
              <X/>
            </button>

            <div className="eyebrow">REACH YOUR CAMPUS</div>
            <h2>Post a <em>listing.</em></h2>
            <p>Share what you're selling or the service you offer.</p>

            <form onSubmit={publish}>
              <label>
                Listing title
                <input
                  required
                  value={form.title}
                  onChange={e => setForm({...form, title: e.target.value})}
                  placeholder="e.g. Used biology textbook"
                />
              </label>

              <div className="twocol">
                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={e => setForm({...form, category: e.target.value})}
                  >
                    {cats.slice(1).map(([v]) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Price (₦)
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={e => setForm({...form, price: e.target.value})}
                    placeholder="5000"
                  />
                </label>
              </div>

              <label>
                Location
                <input
                  required
                  value={form.place}
                  onChange={e => setForm({...form, place: e.target.value})}
                />
              </label>

              <label>
                WhatsApp number
                <input
                  required
                  value={form.phone}
                  onChange={e => setForm({...form, phone: e.target.value})}
                  placeholder="08012345678"
                />
              </label>

              <label>
                Description
                <textarea
                  rows="3"
                  value={form.desc}
                  onChange={e => setForm({...form, desc: e.target.value})}
                  placeholder="Add useful details..."
                />
              </label>

              <button className="submit">
                Publish listing <ArrowUpRight size={17}/>
              </button>

              <small className="hint">
                Your listing will be visible to other CampusPlug visitors.
              </small>
            </form>
          </div>
        </div>
      )}

      {chosen && (
        <div className="shade" onClick={() => setChosen(null)}>
          <div className="modal detail" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setChosen(null)}>
              <X/>
            </button>

            <div className="bigemoji">
              {emoji[chosen.category] || '🛍️'}
            </div>

            <div className="eyebrow">{chosen.category}</div>
            <h2>{chosen.title}</h2>
            <strong className="detailprice">{naira(chosen.price)}</strong>
            <p>{chosen.description}</p>

            <div className="location">
              <MapPin size={15}/>{chosen.location}
            </div>

            <a
              className="submit contact"
              href={chosen.whatsapp
                ? 'https://wa.me/' + chosen.whatsapp.replace(/\D/g, '')
                : '#'}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={18}/>
              Contact seller on WhatsApp
            </a>

            <small className="hint">
              Verify sellers. Never share your OTP or PIN.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}