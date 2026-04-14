import { useNavigate, useLocation } from "react-router-dom";
import Logo from "../assets/Logo.png";
import AuthButton from "../Auth";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const goAndScroll = (sectionId) => {
    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: sectionId } });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
      });
    }
  };

  return (
    <header className="flex items-center justify-between">
      <div
        className="flex items-center gap-2 cursor-pointer"
        onClick={() => navigate("/")}
      >
        <img src={Logo} className="h-9 w-9 rounded-full" />
        <span className="font-semibold">VIO</span>
      </div>

      <nav className="hidden md:flex gap-6">
        <button onClick={() => navigate("/")}>Home</button>

        <button
          onClick={() => goAndScroll("about")}
          className="hover:text-[#17153B] text-base "
        >
          About
        </button>

        <button onClick={() => navigate("/progress")}>Progress</button>

        <button
          onClick={() => goAndScroll("contact")}
          className="hover:text-[#17153B] text-base "
        >
          Contact
        </button>
      </nav>

      <AuthButton />
    </header>
  );
}

export default Navbar;


