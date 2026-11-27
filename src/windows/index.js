import Home from './Home.jsx';
import About from './About.jsx';
import Skills from './Skills.jsx';
import Projects from './Projects.jsx';
import Experience from './Experience.jsx';
import Certs from './Certs.jsx';
import Reviews from './Reviews.jsx';
import Contact from './Contact.jsx';

/** Maps a node id (src/data/nodes.js) to the component shown in its window. */
export const WINDOWS = {
  home: Home,
  about: About,
  skills: Skills,
  projects: Projects,
  experience: Experience,
  certs: Certs,
  reviews: Reviews,
  contact: Contact,
};
