import Navbar from "./Navbar";

const AppLayout = ({ children, maxWidth = "max-w-7xl" }) => {
  return (
    <div className="min-h-screen bg-bg-soft">
      <Navbar />

      <main className={`mx-auto w-full ${maxWidth} px-5 py-8`}>
        {children}
      </main>
    </div>
  );
};

export default AppLayout;