import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { features } from './config/site'
import { useAuth } from './context/Auth'
import Header from './components/Header'
import Footer from './components/Footer'
import Chat from './components/Chat'
import DemoBar from './components/DemoBar'
import { Loading } from './components/ui'
import Home from './pages/Home'
import Events from './pages/Events'
import EventPage from './pages/EventPage'
import NotFound from './pages/NotFound'

const Membership = lazy(() => import('./pages/Membership'))
const Duo = lazy(() => import('./pages/Duo'))
const About = lazy(() => import('./pages/About'))
const Business = lazy(() => import('./pages/Business'))
const Contact = lazy(() => import('./pages/Contact'))
const SignIn = lazy(() => import('./pages/SignIn'))
const Profile = lazy(() => import('./pages/Profile'))
const Admin = lazy(() => import('./pages/Admin'))
const Legal = lazy(() => import('./pages/Legal'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function Private({ children }) {
  const { ready, user, profileReady } = useAuth()
  const { pathname } = useLocation()
  if (!ready || (user && !profileReady)) return <Loading />
  return user ? children : <Navigate to={`/connexion?suite=${encodeURIComponent(pathname)}`} replace />
}

const OldEvent = () => <Navigate to={`/evenements/${useParams().id}`} replace />

// Chaque chapitre est imprimé sur un papier d'une autre couleur.
const papers = { '/': 'menthe', '/evenements': 'mangue', '/binome': 'litchi', '/adhesion': 'ciel', '/asso': 'menthe', '/entreprises': 'gris', '/contact': 'gris', '/connexion': 'peche', '/profil': 'blanc', '/equipe': 'blanc' }
const paperOf = (pathname) => papers[pathname] ?? (pathname.startsWith('/evenements') ? 'mangue' : 'blanc')

export default function App() {
  const { pathname } = useLocation()
  return (
    <>
      <a className="skip" href="#contenu">Aller au contenu</a>
      <ScrollToTop />
      <DemoBar />
      <div className={`shell paper-${paperOf(pathname)}`}>
      <Header />
      <div className="sheet">
      <main id="contenu" tabIndex="-1">
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/evenements" element={<Events />} />
            <Route path="/evenements/:id" element={<EventPage />} />
            {features.membership && <Route path="/adhesion" element={<Membership />} />}
            {features.duo && <Route path="/binome" element={<Private><Duo /></Private>} />}
            {features.business && <Route path="/entreprises" element={<Business />} />}
            <Route path="/asso" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/connexion" element={<SignIn />} />
            <Route path="/profil" element={<Private><Profile /></Private>} />
            <Route path="/equipe" element={<Private><Admin /></Private>} />
            <Route path="/charte" element={<Legal page="charte" />} />
            <Route path="/mentions-legales" element={<Legal page="mentions" />} />
            <Route path="/confidentialite" element={<Legal page="confidentialite" />} />
            {/* Adresses de la première version */}
            <Route path="/event/:id" element={<OldEvent />} />
            <Route path="/auth" element={<Navigate to="/connexion" replace />} />
            <Route path="/profile" element={<Navigate to="/profil" replace />} />
            <Route path="/swipe" element={<Navigate to="/binome" replace />} />
            <Route path="/admin" element={<Navigate to="/equipe" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      </div>
      </div>
      {features.chat && <Chat />}
    </>
  )
}
