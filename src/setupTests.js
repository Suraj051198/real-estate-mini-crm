import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'

// jsdom doesn't implement scrollIntoView (used when changing page).
Element.prototype.scrollIntoView = () => {}

// Every test starts with empty storage: logged out, seed data.
afterEach(() => localStorage.clear())
