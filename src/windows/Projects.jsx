import { PROJECTS } from '../data/projects.js';
import ProjectArt from '../components/ProjectArt.jsx';

export default function Projects() {
  return (
    <div>
      <p className="ti">{'> ls ~/labs'}</p>
      <div className="gr">
        {PROJECTS.map((project, i) => (
          <article key={project.id} className="pj fx" style={{ '--d': `${i * 0.1}s` }}>
            <span className="pid">PRJ-0{i + 1}</span>
            <ProjectArt art={project.art} />
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            {project.tags.map((tag) => (
              <span key={tag} className="tg">
                {tag}
              </span>
            ))}
            <div>
              {project.url ? (
                <a className="bt" href={project.url} target="_blank" rel="noopener noreferrer">
                  {project.cta || 'View project'} ↗
                </a>
              ) : (
                <button className="bt" disabled title="Add a project link">
                  View project
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
