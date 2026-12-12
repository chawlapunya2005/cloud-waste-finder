import { NavLink } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar">
      <NavLink to="/" end>Dashboard</NavLink>
      <NavLink to="/servers">Servers</NavLink>
      <NavLink to="/recommendations">Recommendations</NavLink>
    </nav>
  );
}

export default Navbar;