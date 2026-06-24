import type { PortfolioProject } from "@/data/projects";

interface ProjectVisualProps {
  readonly project: PortfolioProject;
  readonly compact?: boolean;
}

const serviceNodes = ["Gateway", "Student", "Fees", "Academic", "Attendance", "Reports"];
const tokenNodes = ["Primitives", "Semantic", "CVA", "Radix", "Storybook", "Release"];
const mcpNodes = ["Issue", "Collection", "Runner", "Assertions", "Report", "Comment"];
const tuitionNodes = ["Tenant", "Enquiry", "Batch", "Fees", "Attendance", "Exam"];
const resumeNodes = ["Auth", "Profile", "DOCX", "Parser", "PDF", "Export"];

function getNodes(visual: PortfolioProject["visual"]): readonly string[] {
  switch (visual) {
    case "services":
      return serviceNodes;
    case "tokens":
      return tokenNodes;
    case "mcp":
      return mcpNodes;
    case "tuition":
      return tuitionNodes;
    case "resume":
      return resumeNodes;
  }
}

export function ProjectVisual({ project, compact = false }: ProjectVisualProps) {
  const nodes = getNodes(project.visual);

  return (
    <div className={compact ? "project-visual project-visual-compact" : "project-visual"} aria-label={`${project.title} system visual`}>
      <div className="visual-topline">
        <span>{project.eyebrow}</span>
        <span>{project.status}</span>
      </div>
      <div className="visual-grid" aria-hidden="true">
        {nodes.map((node, index) => (
          <div key={node} className={`visual-node visual-node-${index + 1}`}>
            {node}
          </div>
        ))}
      </div>
      <div className="visual-stack">
        {project.stack.slice(0, compact ? 4 : 6).map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </div>
  );
}