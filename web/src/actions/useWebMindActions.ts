import { useContext } from 'react'
import { WebMindActionContext } from './webMindActionContext'

export function useWebMindActions() {
  const value = useContext(WebMindActionContext)
  if (!value) {
    throw new Error('useWebMindActions must be used within WebMindActionProvider')
  }

  return value
}
