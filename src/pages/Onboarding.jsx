import React, { useEffect } from 'react'
import './onboarding/styles/tokens.css'
import './onboarding/styles/base.css'
import OnboardingForm from './onboarding/OnboardingForm.jsx'

export default function Onboarding() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Pull Global | Client Onboarding'
    return () => { document.title = previous }
  }, [])

  return (
    <div className="onboarding" style={{ paddingTop: '72px' }}>
      <main className="page">
        <OnboardingForm />
      </main>
    </div>
  )
}
