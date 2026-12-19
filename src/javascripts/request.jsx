import React from 'react'
import {createRoot} from 'react-dom/client'
import './menu'
import '../stylesheets/foundation.css'
import '../stylesheets/components.css'
import '../stylesheets/request.css'
import Enquiry from './Enquiry.jsx'

createRoot(document.getElementById('request')).render(
  <Enquiry detailed={location.pathname.endsWith('/brief.html')}/>
)
