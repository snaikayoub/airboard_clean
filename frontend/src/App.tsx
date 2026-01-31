import { useState } from 'react'
import { ThemeProvider } from './components/ThemeContext'
import { DataDirProvider } from './contexts/DataDirContext'
import DashboardPage from './components/pages/DashboardPage'
import WindyMapPage from './components/pages/WindyMapPage'
import TopBar from './components/TopBar'

type Page = 'dashboard' | 'map'

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard')

  const handleNavigate = (page: string) => {
    if (page === 'dashboard' || page === 'map') {
      setCurrentPage(page as Page)
    }
  }

  return (
    <ThemeProvider>
      <DataDirProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
          {currentPage === 'dashboard' && (
            <DashboardPage onNavigate={handleNavigate} />
          )}
          {currentPage === 'map' && (
            <>
              <TopBar currentPage="map" onNavigate={handleNavigate} />
              <div className="pt-16">
                <WindyMapPage onNavigate={handleNavigate} />
              </div>
            </>
          )}
        </div>
      </DataDirProvider>
    </ThemeProvider>
  )
}

export default App
