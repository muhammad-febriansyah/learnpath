/* Learnpath landing — app shell. */

function LandingApp() {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav/>
      <main className="flex-1">
        <Hero/>
        <LogosBar/>
        <Features/>
        <HowItWorks/>
        <Courses/>
        <AITutor/>
        <Stats/>
        <Testimonials/>
        <Pricing/>
        <FAQ/>
        <CTABanner/>
      </main>
      <Footer/>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<LandingApp />);
