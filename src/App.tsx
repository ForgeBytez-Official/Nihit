import { BrowserRouter } from 'react-router-dom'
import { Layout } from './components/layout/Layout/Layout'
import { ToastProvider } from './components/ui/Toast'
import { SmoothScrollProvider } from './lib/smoothScroll'

// Full react-router-dom routing with Lenis smooth scrolling.
export default function App() {
  return (
    <BrowserRouter>
      <SmoothScrollProvider>
        <ToastProvider>
          <Layout />
        </ToastProvider>
      </SmoothScrollProvider>
    </BrowserRouter>
  )
}