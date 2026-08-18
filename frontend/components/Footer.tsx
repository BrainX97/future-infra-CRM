function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="mt-auto text-white"
      style={{
        background: "linear-gradient(90deg, #036A70 0%, #06CDD4 55%, #5BEFF4 100%)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-2 text-center md:text-left">
        <p className="text-sm text-white/90">
          © {year} Future Infrastructure. All rights reserved.
        </p>
        <p className="text-sm text-white/90">
          Powered by{" "}
          <span className="font-semibold text-white">BrainX Software</span>
          {" · "}
          <a
            href="https://www.brainxsoftware.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-cyan-100 transition-colors"
          >
            www.brainxsoftware.com
          </a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
