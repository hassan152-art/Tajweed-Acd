import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router'
// Headings, labels and reading text (20 Dec 2026: fonts like the site the user sent)
import '@fontsource-variable/bricolage-grotesque/opsz.css'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/dm-sans/wght-italic.css'
import '@fontsource/amiri/arabic-700.css'
import './styles.css'
import './motion.css'
import Layout from './components/Layout'
import { DataProvider, firstContent } from './data'
import Booking from './pages/Booking'
import Contact from './pages/Contact'
import Course, { Courses } from './pages/Course'
import Home from './pages/Home'
import Pricing from './pages/Pricing'
import { About, NotFound, Policies } from './pages/Simple'
import { ParentLogin, ParentPortal } from './pages/Parent'
import { Teacher, Teachers } from './pages/Teachers'

// The one-file demo has no server behind it, so its addresses live after the #.
const Router = import.meta.env.MODE === 'demo' ? HashRouter : BrowserRouter

firstContent().then((first) => createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DataProvider first={first}>
      <Router>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/nazra" element={<Navigate to="/courses/quran-for-kids" replace />} />
            <Route path="courses/tarbiya-for-kids" element={<Navigate to="/courses/kids-tarbiya" replace />} />
            <Route path="courses/:slug" element={<Course />} />
            <Route path="teachers" element={<Teachers />} />
            <Route path="teachers/:slug" element={<Teacher />} />
            <Route path="pricing" element={<Pricing />} />
            <Route path="about" element={<About />} />
            <Route path="policies" element={<Policies />} />
            <Route path="free-trial" element={<Booking kind="trial" key="trial" />} />
            <Route path="free-consultation" element={<Booking kind="consultation" key="consultation" />} />
            <Route path="contact" element={<Contact />} />
            <Route path="parent-login" element={<ParentLogin />} />
            <Route path="parent" element={<ParentPortal />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Router>
    </DataProvider>
  </StrictMode>,
))
