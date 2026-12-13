import { NavLink } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar" aria-label="Primary navigation">
      <NavLink to="/" end>Dashboard</NavLink>
      <NavLink to="/servers">Servers</NavLink>
      <NavLink to="/recommendations">Recommendations</NavLink>
    </nav>
  );
}

export default Navbar;
