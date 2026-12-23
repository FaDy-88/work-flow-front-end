import { Link } from "react-router-dom";
import { FiBell, FiCalendar, FiCheckSquare, FiFolder, FiUsers, FiBarChart2 } from "react-icons/fi";
import logo from "../assets/Logo.jpeg";
import { btnOutline, btnPrimary } from "../styles/ui";

const features = [
  [FiFolder, "Projects", "Plan work, add members and follow progress."],
  [FiCheckSquare, "Tasks", "A drag and drop board with checklists and comments."],
  [FiCalendar, "Leave and calendar", "Request time off and see every deadline."],
  [FiUsers, "Team", "Roles for admins, managers and employees."],
  [FiBarChart2, "Reports", "Spot overdue work and export it to CSV."],
  [FiBell, "Notifications", "Know when something needs your attention."],
];

function Landing() {
  return (
    <main className="min-h-screen bg-base-200">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <div className="flex items-center gap-2 text-xl font-bold">
          <img src={logo} alt="" className="h-9 w-9 rounded-lg" />
          <span>
            Work<span className="text-brand-fg">Flow</span>
          </span>
        </div>
        <Link to="/login" className={`${btnOutline} px-4 py-2`}>Log in</Link>
      </header>

      <section className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-4xl font-bold leading-tight text-gray-900 sm:text-5xl">
          Your team’s work, <span className="text-brand-fg">in one place</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-gray-500">
          WorkFlow keeps projects, tasks, leave requests and announcements together.
        </p>
        <Link to="/login" className={`${btnPrimary} mt-8 px-8 py-3`}>Get started</Link>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-5 pb-20 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(([Icon, title, text]) => (
          <article key={title} className="rounded-2xl border border-gray-200 bg-base-100 p-6 shadow-sm">
            <Icon className="mb-3 h-6 w-6 text-brand-fg" />
            <h2 className="font-semibold text-gray-900">{title}</h2>
            <p className="mt-1 text-sm text-gray-500">{text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

export default Landing;
