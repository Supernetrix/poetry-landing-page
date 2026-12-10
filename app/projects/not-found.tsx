import Link from "next/link";
import "../components/ProjectsMosaic.css";

export default function ProjectNotFound() {
  return (
    <main className="projects-mosaic">
      <h1 className="projects-mosaic__title">Project not found</h1>
      <p>This project may have moved or is no longer published.</p>
      <Link href="/projects" className="underline">Back to Projects</Link>
    </main>
  );
}
