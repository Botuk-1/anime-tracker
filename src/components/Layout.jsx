import Navbar from './Navbar'

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <div className="ambient-bg" aria-hidden="true">
        <span className="ambient-orb orb-a" />
        <span className="ambient-orb orb-b" />
        <span className="ambient-orb orb-c" />
        <span className="ambient-petal petal-a" />
        <span className="ambient-petal petal-b" />
        <span className="ambient-petal petal-c" />
        <span className="ambient-petal petal-d" />
      </div>
      <Navbar />
      <main className="page-content">{children}</main>
    </div>
  )
}
