import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './collection.css'
import './product-sections.css'
import './buyer-resources.css'
import './commercial-details.css'
import './quality.css'
import './editorial.css'
import './footer-social.css'
import './ux-refinements.css'
import './reading-refinements.css'

const root = document.getElementById('root')!
const path=window.location.pathname
if (root.hasChildNodes() && root.querySelector('main')) hydrateRoot(root, <App path={path} />)
else createRoot(root).render(<App path={path} />)

import './manufacturing.css'

import './studio.css'
import './design.css'
import './product-study.css'

import './campaign.css'
import './polish.css'
import './colour.css'
import './rhythm.css'
import './finish.css'
import './story.css'
import './atelier.css'
import './folio.css'
