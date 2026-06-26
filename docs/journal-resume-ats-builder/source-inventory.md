# Resume ATS Builder Source Inventory

This note exists because the Resume ATS repos currently have limited project-level markdown. It summarizes the source evidence used for the portfolio journal entry without linking visitors to the source repositories.

## Backend Evidence

Backend repo: `resumeats-java`

The backend is a Java 21 Spring Boot application with these notable dependencies and source areas:

- Spring Boot web, validation, security, actuator, JPA, JDBC, and data REST starters.
- JWT authentication through `jjwt-api`, `jjwt-impl`, and `jjwt-jackson`.
- PostgreSQL runtime driver and H2 test database.
- Apache POI `poi-ooxml` for DOCX parsing.
- iText for PDF processing.
- Entities for users, resumes, contact info, education, work experience, skills, and certifications.
- Controllers for auth, users, resumes, resume content, ATS workflows, and health checks.
- Services for authentication, resume persistence, resume content, PDF generation, resume parsing, ATS scoring, optimization, and job matching.
- DTOs split into request and response models.
- Global exception handling and domain-specific exceptions.

## Frontend Evidence

Frontend repo: `resumeats-react`

The frontend is a React/Vite application with:

- React 18, TypeScript, Vite, React Router, MUI, Emotion, Axios, TanStack Query, React Hook Form, Zod, and Zustand.
- API clients for auth and resume workflows.
- Auth store and protected route handling.
- Login and signup pages.
- Dashboard and app layout surfaces.
- Shared resume/auth types.

## Honest Scope

This is a supporting project in the portfolio, not presented as a flagship system. The evidence shows a meaningful full-stack exploration of structured resume data, authentication, document generation/parsing, ATS scoring, and job matching, but the project needs stronger product documentation before it should be positioned as a mature shipped product.