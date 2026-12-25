import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import BackgroundCarousel from './components/BackgroundCarousel'
import Layout from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import Programs from './pages/Programs'
import ProgramDetail from './pages/ProgramDetail'
import Communities from './pages/Communities'
import Teams from './pages/Teams'
import Partner from './pages/Partner'
import Donate from './pages/Donate'
import Contact from './pages/Contact'
import Story from './pages/Story'
import NotFound from './pages/NotFound'
import Admin from './pages/Admin'

export default function App() {
  return (
    <BrowserRouter>
      <BackgroundCarousel />
      <div className="site-frame">
        <Routes>
          <Route path="/admin" element={<Admin />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/programs/:slug" element={<ProgramDetail />} />
            <Route path="/communities" element={<Communities />} />
            <Route path="/teams" element={<Teams />} />
            <Route path="/partner" element={<Partner />} />
            <Route path="/donate" element={<Donate />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/stories/:slug" element={<Story />} />
            <Route path="/about-us" element={<Navigate to="/about" replace />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </div>
    </BrowserRouter>
  )
}
